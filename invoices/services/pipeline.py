import traceback
from invoices.services.ocr_service import extract_text
from invoices.services.mistral_extractor import extract_invoice_data
from invoices.services.validation_service import validate_invoice
from invoices.services.matching_service import perform_two_way_match, perform_three_way_match
from approvals.services.workflow_service import trigger_approval_workflow

def run_invoice_pipeline(invoice, user):
    """
    Sequentially executes:
      1. OCR & AI Field Extraction
      2. Compliance Validation
      3. PO/GRN Matching
      4. Approval Routing
    """
    # 1. OCR Extraction
    invoice.ocr_status = "PROCESSING"
    invoice.save()
    
    try:
        raw_text = extract_text(invoice.invoice_file.path)
        invoice.raw_extracted_text = raw_text
        
        try:
            ai_data = extract_invoice_data(raw_text)
            invoice.extracted_data = ai_data
            
            # Map extracted key reference fields back to database for indexing/matching
            if ai_data.get("po_number"):
                invoice.po_number = ai_data.get("po_number")
            if ai_data.get("grn_number"):
                invoice.grn_number = ai_data.get("grn_number")
                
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
        # Determine whether to run 2-Way or 3-Way matching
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
        from invoices.models import Invoice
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
        from invoices.models import Invoice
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
