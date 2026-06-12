from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Invoice
from .serializers import InvoiceSerializer
from vendors.models import Vendor
from .services.ocr_service import extract_text
from .services.mistral_extractor import (
    extract_invoice_data
)
from .services.validation_service import (
    validate_invoice
)
from .services.matching_service import (
    perform_two_way_match
)
from .services.matching_service import (
    perform_three_way_match
)

class InvoiceViewSet(viewsets.ModelViewSet):

    queryset = Invoice.objects.all().order_by('-created_at')
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        invoice = serializer.save(
            uploaded_by=self.request.user
        )
        from invoices.services.pipeline import run_pipeline_in_background
        run_pipeline_in_background(invoice.id, self.request.user.id)


class BulkUploadView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        vendor_id = request.data.get("vendor")

        if not vendor_id:
            return Response(
                {"error": "vendor is required"},
                status=400
            )

        try:
            vendor = Vendor.objects.get(id=vendor_id)
        except Vendor.DoesNotExist:
            return Response(
                {"error": "Vendor not found"},
                status=404
            )

        files = request.FILES.getlist("files")

        if not files:
            return Response(
                {"error": "No files uploaded"},
                status=400
            )

        allowed_extensions = [
            ".pdf",
            ".jpg",
            ".jpeg",
            ".png",
            ".tiff"
        ]

        uploaded = []
        invalid_files = []

        last_invoice_id = Invoice.objects.count()

        for index, file in enumerate(files):

            filename = file.name.lower()

            if not any(
                filename.endswith(ext)
                for ext in allowed_extensions
            ):
                invalid_files.append(file.name)
                continue

            invoice = Invoice.objects.create(
                vendor=vendor,
                invoice_number=f"BULK-{last_invoice_id + index + 1}",
                invoice_date="2026-06-12",
                amount=0,
                invoice_file=file,
                uploaded_by=request.user
            )
            from invoices.services.pipeline import run_pipeline_in_background
            run_pipeline_in_background(invoice.id, request.user.id)

            uploaded.append({
                "id": invoice.id,
                "invoice_number": invoice.invoice_number
            })

        return Response({
            "uploaded_count": len(uploaded),
            "uploaded_invoices": uploaded,
            "invalid_files": invalid_files
        })

class EmailIngestionView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):
        import re
        import uuid

        sender = request.data.get("sender")
        subject = request.data.get("subject")
        file = request.FILES.get("file")

        if not sender or not file:
            return Response(
                {"error": "sender email and attachment file are required"},
                status=400
            )

        # Match vendor by email
        try:
            vendor = Vendor.objects.get(email__iexact=sender)
        except Vendor.DoesNotExist:
            # Fallback to first vendor or return error
            vendor = Vendor.objects.first()
            if not vendor:
                return Response(
                    {"error": "No vendor found in system to assign the email invoice to"},
                    status=400
                )

        # Generate invoice number from subject, or default
        invoice_number = f"EMAIL-{uuid.uuid4().hex[:6].upper()}"
        if subject:
            # try to parse invoice number if present, e.g. INV-100 or Invoice 100
            match = re.search(r'(?:\bInvoice\b|\bINV\b|\bNo\b|#)\s*[:\-\s#]*([A-Z0-9\-]+)', subject, re.IGNORECASE)
            if match:
                parsed_num = match.group(1).strip()
                if parsed_num and not Invoice.objects.filter(invoice_number=parsed_num).exists():
                    invoice_number = parsed_num

        invoice = Invoice.objects.create(
            vendor=vendor,
            invoice_number=invoice_number,
            invoice_date="2026-06-12",
            amount=0,
            invoice_file=file,
            source='EMAIL',
            uploaded_by=request.user
        )
        from invoices.services.pipeline import run_pipeline_in_background
        run_pipeline_in_background(invoice.id, request.user.id)

        return Response({
            "message": "Email processed and invoice created successfully",
            "invoice_id": invoice.id,
            "invoice_number": invoice.invoice_number,
            "vendor_name": vendor.vendor_name,
            "sender": sender,
            "subject": subject
        })
class ProcessOCRView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:
            invoice = Invoice.objects.get(
                id=invoice_id
            )
        except Invoice.DoesNotExist:
            return Response(
                {"error": "Invoice not found"},
                status=404
            )

        invoice.ocr_status = "PROCESSING"
        invoice.save()

        # OCR Extraction
        try:
            extracted_text = extract_text(
                invoice.invoice_file.path
            )

        except Exception as e:

            invoice.ocr_status = "FAILED"
            invoice.save()

            return Response(
                {"error": f"OCR Error: {str(e)}"},
                status=500
            )

        invoice.raw_extracted_text = extracted_text

        # AI Extraction
        try:

            ai_data = extract_invoice_data(
                extracted_text
            )

            invoice.extracted_data = ai_data

        except Exception as e:

            invoice.extracted_data = {
                "error": str(e)
            }

            ai_data = {
                "error": str(e)
            }

        invoice.ocr_status = "COMPLETED"
        invoice.save()

        return Response({
            "invoice_id": invoice.id,
            "ocr_status": invoice.ocr_status,
            "raw_text": extracted_text,
            "ai_extracted_data": ai_data
        })
class ValidateInvoiceView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:

            invoice = Invoice.objects.get(
                id=invoice_id
            )

        except Invoice.DoesNotExist:

            return Response(
                {
                    "error": "Invoice not found"
                },
                status=404
            )

        errors = validate_invoice(
            invoice
        )

        if errors:

            invoice.validation_status = (
                "FAILED"
            )

            invoice.validation_errors = (
                errors
            )

        else:

            invoice.validation_status = (
                "PASSED"
            )

            invoice.validation_errors = []

        invoice.save()

        return Response({
            "invoice_id": invoice.id,
            "validation_status":
                invoice.validation_status,
            "errors":
                invoice.validation_errors
        })
class TwoWayMatchView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:
            invoice = Invoice.objects.get(
                id=invoice_id
            )

        except Invoice.DoesNotExist:

            return Response(
                {
                    "error": "Invoice not found"
                },
                status=404
            )

        errors = perform_two_way_match(
            invoice
        )

        if errors:

            invoice.matching_status = (
                "FAILED"
            )

            invoice.matching_errors = (
                errors
            )

        else:

            invoice.matching_status = (
                "MATCHED"
            )

            invoice.matching_errors = []

        invoice.save()

        return Response({
            "invoice_id": invoice.id,
            "matching_status":
                invoice.matching_status,
            "errors":
                invoice.matching_errors
        })

class ThreeWayMatchView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:

            invoice = Invoice.objects.get(
                id=invoice_id
            )

        except Invoice.DoesNotExist:

            return Response(
                {
                    "error": "Invoice not found"
                },
                status=404
            )

        errors = perform_three_way_match(
            invoice
        )

        if errors:

            invoice.matching_status = (
                "FAILED"
            )

            invoice.matching_errors = (
                errors
            )

        else:

            invoice.matching_status = (
                "MATCHED"
            )

            invoice.matching_errors = []

        invoice.save()

        return Response({
            "invoice_id": invoice.id,
            "matching_status":
                invoice.matching_status,
            "errors":
                invoice.matching_errors
        })


from .models import PaymentRequest
from .serializers import PaymentRequestSerializer
from approvals.models import AuditLog
import uuid


class PaymentRequestViewSet(viewsets.ModelViewSet):

    queryset = PaymentRequest.objects.all().order_by('-created_at')
    serializer_class = PaymentRequestSerializer
    permission_classes = [IsAuthenticated]


class ProcessPaymentView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:

            invoice = Invoice.objects.get(
                id=invoice_id
            )

        except Invoice.DoesNotExist:

            return Response(
                {"error": "Invoice not found"},
                status=404
            )

        if invoice.status != 'APPROVED':

            return Response(
                {
                    "error": f"Invoice cannot be paid. Current status: {invoice.status}. Only APPROVED invoices can be paid."
                },
                status=400
            )

        # Get or create payment request
        payment_req, created = (
            PaymentRequest.objects
            .get_or_create(
                invoice=invoice,
                defaults={
                    'amount': invoice.amount,
                    'status': 'PENDING'
                }
            )
        )

        payment_req.status = 'INITIATED'
        payment_req.save()

        # Simulate bank payment processing
        txn_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
        payment_req.payment_reference = txn_id
        payment_req.status = 'COMPLETED'
        payment_req.save()

        # Update invoice status
        invoice.status = 'PAID'
        invoice.save()

        # Log audit action
        AuditLog.objects.create(
            invoice=invoice,
            user=request.user,
            action="PAYMENT_PROCESSED",
            details=f"Payment of {payment_req.amount} processed successfully. Txn Ref: {txn_id}"
        )

        return Response({
            "message": "Payment processed successfully",
            "invoice_id": invoice.id,
            "invoice_status": invoice.status,
            "payment_reference": txn_id,
            "payment_status": payment_req.status,
            "amount": float(payment_req.amount)
        })