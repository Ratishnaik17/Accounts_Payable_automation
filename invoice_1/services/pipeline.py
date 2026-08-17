import traceback
from invoice_1.services.ocr_service import extract_text
from invoice_1.services.mistral_extractor import extract_invoice_data
from invoice_1.services.validation_service import validate_invoice
from invoice_1.services.matching_service import perform_two_way_match, perform_three_way_match

def run_invoice_pipeline(invoice, user):
    """
    Sequentially executes for the new invoice_1 model:
      1. OCR (Mistral OCR) & AI Field Extraction (LangChain structured output)
      2. Compliance Validation
      3. PO/GRN Matching
    """
    # 1. OCR Extraction
    invoice.ocr_status = "PROCESSING"
    invoice.save()
    
    try:
        ocr_res = extract_text(invoice.invoice_file.path)
        raw_text = ocr_res["text"]
        invoice.raw_extracted_text = raw_text
        invoice.ocr_pages_processed = ocr_res["pages_processed"]
        invoice.ocr_cost = ocr_res["ocr_cost"]
        
        try:
            ai_res = extract_invoice_data(raw_text)
            ai_data = ai_res["data"]
            invoice.extracted_data = ai_data
            
            invoice.ai_input_tokens = ai_res["input_tokens"]
            invoice.ai_output_tokens = ai_res["output_tokens"]
            invoice.ai_total_tokens = ai_res["total_tokens"]
            invoice.ai_cost = ai_res["ai_cost"]
            
            try:
                ocr_c = float(ocr_res["ocr_cost"] or 0)
                ai_c = float(ai_res["ai_cost"] or 0)
                invoice.total_cost = ocr_c + ai_c
            except Exception:
                invoice.total_cost = 0.0
            
            # Map extracted key reference fields back to database for indexing/matching
            if ai_data.get("po_number"):
                invoice.po_number = ai_data.get("po_number")
            if ai_data.get("grn_number"):
                invoice.grn_number = ai_data.get("grn_number")
                
            # Auto-extract and map Vendor, Invoice Number, Invoice Date, and Amount
            extracted_vendor = ai_data.get("vendor_name")
            if extracted_vendor:
                from vendors.models import Vendor
                vendor = Vendor.objects.filter(vendor_name__icontains=extracted_vendor).first()
                if vendor:
                    invoice.vendor = vendor
                    
            extracted_inv_num = ai_data.get("invoice_number")
            if extracted_inv_num:
                invoice.invoice_number = extracted_inv_num
                
            extracted_date = ai_data.get("invoice_date")
            if extracted_date:
                invoice.invoice_date = extracted_date
                
            extracted_amount = ai_data.get("amount")
            if extracted_amount:
                try:
                    invoice.amount = float(extracted_amount)
                except (ValueError, TypeError):
                    pass
                
        except Exception as e:
            invoice.extracted_data = {"error": f"AI Parsing failed: {str(e)}"}
            
        invoice.ocr_status = "COMPLETED"
    except Exception as e:
        invoice.ocr_status = "FAILED"
        invoice.extracted_data = {"error": f"OCR extraction failed: {str(e)}"}
    
    invoice.save()
    
    # 2. Validation
    try:
        val_errors = validate_invoice(invoice)
        if val_errors:
            invoice.validation_status = "FAILED"
            invoice.validation_errors = val_errors
        else:
            invoice.validation_status = "PASSED"
            invoice.validation_errors = []
    except Exception as e:
        invoice.validation_status = "FAILED"
        invoice.validation_errors = [f"Validation system error: {str(e)}"]
        
    invoice.save()
    
    # 3. PO/GRN Matching
    try:
        extracted_data = invoice.extracted_data or {}
        has_grn = bool(extracted_data.get("grn_number") or invoice.grn_number)
        
        if has_grn:
            match_errors = perform_three_way_match(invoice)
        else:
            match_errors = perform_two_way_match(invoice)
            
        if match_errors:
            invoice.matching_status = "FAILED"
            invoice.matching_errors = match_errors
        else:
            invoice.matching_status = "MATCHED"
            invoice.matching_errors = []
    except Exception as e:
        invoice.matching_status = "FAILED"
        invoice.matching_errors = [f"Matching system error: {str(e)}"]
        
    invoice.save()
    
    return invoice

def run_pipeline_in_background(invoice_id, user_id):
    import sys
    from django.conf import settings
    
    is_testing = 'test' in sys.argv or getattr(settings, 'TESTING', False)
    
    if is_testing:
        from invoice_1.models import Invoice
        from django.contrib.auth import get_user_model
        try:
            User = get_user_model()
            invoice = Invoice.objects.get(id=invoice_id)
            user = User.objects.get(id=user_id)
            run_invoice_pipeline(invoice, user)
        except Exception as e:
            print(f"Background pipeline failed: {str(e)}")
            traceback.print_exc()
        return

    def run_pipeline():
        from django.db import close_old_connections
        from invoice_1.models import Invoice
        from django.contrib.auth import get_user_model
        
        close_old_connections()
        try:
            User = get_user_model()
            invoice = Invoice.objects.get(id=invoice_id)
            user = User.objects.get(id=user_id)
            
            run_invoice_pipeline(invoice, user)
        except Exception as e:
            print(f"Background pipeline failed: {str(e)}")
            traceback.print_exc()
        finally:
            close_old_connections()
            
    import threading
    threading.Thread(target=run_pipeline).start()
