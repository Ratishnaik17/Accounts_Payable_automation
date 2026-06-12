from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from vendors.models import Vendor
from invoices.models import Invoice
from invoices.services.mistral_extractor import generate_mock_invoice_data
from invoices.services.validation_service import validate_invoice

User = get_user_model()

class InvoiceAPITests(APITestCase):

    def setUp(self):
        # Create user
        self.user = User.objects.create_user(
            username='test_exec',
            password='Password@123',
            email='test@company.com',
            role='AP_EXECUTIVE'
        )
        # Create vendor
        self.vendor = Vendor.objects.create(
            vendor_name='Acme Corp',
            gst_number='27AAAAA1111A1Z1',
            email='billing@acme.com',
            phone='+12345678',
            address='123 Acme St',
            bank_account='1234567890',
            ifsc_code='ACME0001',
            status='APPROVED'
        )

    def test_bulk_upload_view(self):
        self.client.force_authenticate(user=self.user)
        file1 = SimpleUploadedFile("invoice1.pdf", b"pdf content", content_type="application/pdf")
        file2 = SimpleUploadedFile("invoice2.png", b"png content", content_type="image/png")
        
        response = self.client.post(
            '/api/invoices/bulk-upload/',
            {
                'vendor': self.vendor.id,
                'files': [file1, file2]
            },
            format='multipart'
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['uploaded_count'], 2)
        
        invoices = Invoice.objects.filter(vendor=self.vendor)
        self.assertEqual(invoices.count(), 2)
        for inv in invoices:
            self.assertEqual(inv.uploaded_by, self.user)
            self.assertTrue(inv.invoice_number.startswith("BULK-"))

    def test_email_ingestion_view(self):
        self.client.force_authenticate(user=self.user)
        attachment = SimpleUploadedFile("billing_invoice.pdf", b"pdf content", content_type="application/pdf")
        
        response = self.client.post(
            '/api/invoices/email-ingestion/',
            {
                'sender': 'billing@acme.com',
                'subject': 'Invoice #INV-9988 for goods',
                'file': attachment
            },
            format='multipart'
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['invoice_number'], 'INV-9988')
        self.assertEqual(response.data['vendor_name'], 'Acme Corp')
        
        invoice = Invoice.objects.get(invoice_number='INV-9988')
        self.assertEqual(invoice.vendor, self.vendor)
        self.assertEqual(invoice.source, 'EMAIL')

    def test_ocr_mock_fallback_parsing(self):
        ocr_text = """
        Purchase Order No: PO-2026-4455
        Goods Receipt Note: GRN-8877
        Invoice: INV-4455
        Total Amount: $12500.00
        Vendor: ACME Corporation
        """
        extracted = generate_mock_invoice_data(ocr_text)
        self.assertEqual(extracted['po_number'], 'PO-2026-4455')
        self.assertEqual(extracted['grn_number'], 'GRN-8877')
        self.assertEqual(extracted['invoice_number'], 'INV-4455')
        self.assertEqual(extracted['amount'], '12500.00')

    def test_validation_service_model_fallbacks(self):
        # Create invoice without extracted_data to test model-level fallback validation
        invoice = Invoice.objects.create(
            vendor=self.vendor,
            invoice_number='INV-MOCK-999',
            invoice_date='2026-06-12',
            amount=5000.00,
            invoice_file=SimpleUploadedFile("dummy.pdf", b"content"),
            uploaded_by=self.user
        )
        errors = validate_invoice(invoice)
        # Since vendor is approved and invoice has all fields, validation should pass without errors
        self.assertEqual(errors, [])

    def test_automated_ingestion_pipeline(self):
        from unittest.mock import patch
        
        with patch('invoices.services.pipeline.extract_text') as mock_extract_text, \
             patch('invoices.services.pipeline.extract_invoice_data') as mock_extract_invoice_data:
             
            mock_extract_text.return_value = "Mocked OCR text PO001 and GRN001"
            mock_extract_invoice_data.return_value = {
                "vendor_name": "Acme Corp",
                "vendor_gstin": "27AAAAA1111A1Z1",
                "invoice_number": "INV-AUTO-999",
                "invoice_date": "2026-06-12",
                "due_date": "2026-06-12",
                "currency": "USD",
                "amount": "500.00",
                "subtotal": "500.00",
                "tax_amount": "0.00",
                "payment_terms": "Net 30",
                "po_number": "PO001",
                "grn_number": "GRN001",
                "line_items": []
            }
            
            self.client.force_authenticate(user=self.user)
            invoice_file = SimpleUploadedFile("invoice_sample.pdf", b"mock content", content_type="application/pdf")
            
            response = self.client.post(
                '/api/invoices/',
                {
                    'vendor': self.vendor.id,
                    'invoice_number': 'INV-AUTO-999',
                    'invoice_date': '2026-06-12',
                    'amount': '500.00',
                    'invoice_file': invoice_file
                },
                format='multipart'
            )
            self.assertEqual(response.status_code, 201)
            
            # Verify the pipeline triggered and processed the invoice
            invoice = Invoice.objects.get(invoice_number='INV-AUTO-999')
            self.assertEqual(invoice.ocr_status, 'COMPLETED')
            self.assertEqual(invoice.validation_status, 'PASSED')
            self.assertEqual(invoice.status, 'UPLOADED')
            self.assertFalse(invoice.approvals.exists())

            # Now, trigger the approvals workflow manually via API
            trigger_response = self.client.post(
                f'/api/approvals/trigger-approval/{invoice.id}/'
            )
            self.assertEqual(trigger_response.status_code, 200)
            
            # Re-fetch invoice and assert approvals are created and status is PROCESSING
            invoice.refresh_from_db()
            self.assertEqual(invoice.status, 'PROCESSING')
            self.assertTrue(invoice.approvals.filter(role='MANAGER', status='PENDING').exists())
