from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from invoices.models import Invoice
from approvals.models import AuditLog
from approvals.serializers import AuditLogSerializer


class APAgingReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        now = timezone.now()

        invoices = Invoice.objects.exclude(
            status='PAID'
        ).order_by('created_at')

        report_data = {
            "under_30": [],
            "between_30_60": [],
            "between_60_90": [],
            "over_90": []
        }

        for inv in invoices:

            age = (now - inv.created_at).days

            data = {
                "id": inv.id,
                "invoice_number": inv.invoice_number,
                "invoice_date": str(inv.invoice_date),
                "vendor_name": inv.vendor.vendor_name,
                "amount": float(inv.amount),
                "age_days": age,
                "status": inv.status
            }

            if age < 30:
                report_data["under_30"].append(data)
            elif age < 60:
                report_data["between_30_60"].append(data)
            elif age < 90:
                report_data["between_60_90"].append(data)
            else:
                report_data["over_90"].append(data)

        return Response(report_data)


class InvoiceStatusReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        invoices = Invoice.objects.all().order_by('-created_at')

        data = []

        for inv in invoices:

            data.append({
                "id": inv.id,
                "invoice_number": inv.invoice_number,
                "vendor_name": inv.vendor.vendor_name,
                "amount": float(inv.amount),
                "invoice_date": str(inv.invoice_date),
                "status": inv.status,
                "ocr_status": inv.ocr_status,
                "validation_status": inv.validation_status,
                "matching_status": inv.matching_status
            })

        return Response(data)


class ExceptionReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Fetch invoices that failed validation or PO matching
        exceptions = Invoice.objects.filter(
            validation_status='FAILED'
        ) | Invoice.objects.filter(
            matching_status='FAILED'
        )

        data = []

        for inv in exceptions.distinct().order_by('-created_at'):

            data.append({
                "id": inv.id,
                "invoice_number": inv.invoice_number,
                "vendor_name": inv.vendor.vendor_name,
                "amount": float(inv.amount),
                "validation_status": inv.validation_status,
                "validation_errors": inv.validation_errors or [],
                "matching_status": inv.matching_status,
                "matching_errors": inv.matching_errors or []
            })

        return Response(data)


class AuditLogsReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        logs = AuditLog.objects.all().order_by('-created_at')

        return Response(
            AuditLogSerializer(
                logs,
                many=True
            ).data
        )


class GSTTaxReportView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Summarize tax metrics
        invoices = Invoice.objects.all().order_by('-created_at')

        report = []

        for inv in invoices:

            ext_data = inv.extracted_data or {}

            # Parse tax amounts
            try:
                subtotal = float(ext_data.get('subtotal', inv.amount))
            except Exception:
                subtotal = float(inv.amount)

            try:
                tax_amount = float(ext_data.get('tax_amount', 0.0))
            except Exception:
                tax_amount = 0.0

            gstin = ext_data.get(
                'vendor_gstin',
                inv.extracted_gst_number or ''
            )

            report.append({
                "invoice_id": inv.id,
                "invoice_number": inv.invoice_number,
                "vendor_name": inv.vendor.vendor_name,
                "gstin": gstin,
                "total_amount": float(inv.amount),
                "taxable_amount": subtotal,
                "tax_amount": tax_amount
            })

        return Response(report)
