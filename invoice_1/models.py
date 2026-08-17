from django.db import models
from django.conf import settings
from vendors.models import Vendor
from approvals.models import ApprovalMatrix

class Invoice(models.Model):
    STATUS_CHOICES = [
        ('UPLOADED', 'Uploaded'),
        ('PROCESSING', 'Processing'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('PAID', 'Paid')
    ]

    SOURCE_CHOICES = [
        ('UPLOAD', 'Upload'),
        ('EMAIL', 'Email')
    ]

    vendor = models.ForeignKey(
        Vendor,
        on_delete=models.CASCADE,
        related_name='invoice_1_invoices',
        null=True,
        blank=True
    )

    invoice_number = models.CharField(
        max_length=100,
        unique=True,
        null=True,
        blank=True
    )

    invoice_date = models.DateField(
        null=True,
        blank=True
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    invoice_file = models.FileField(
        upload_to='invoices/'
    )

    source = models.CharField(
        max_length=20,
        choices=SOURCE_CHOICES,
        default='UPLOAD'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='UPLOADED'
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='invoice_1_uploaded_invoices'
    )

    # OCR Fields
    extracted_vendor_name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    extracted_invoice_number = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    extracted_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True
    )

    extracted_gst_number = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    raw_extracted_text = models.TextField(
        blank=True,
        null=True
    )

    ocr_status = models.CharField(
        max_length=20,
        default='PENDING'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    extracted_data = models.JSONField(
        null=True,
        blank=True
    )

    validation_status = models.CharField(
        max_length=20,
        default="PENDING"
    )

    validation_errors = models.JSONField(
        null=True,
        blank=True
    )
    
    po_number = models.CharField(
        max_length=100,
        null=True,
        blank=True
    )

    matching_status = models.CharField(
        max_length=20,
        default='PENDING'
    )

    matching_errors = models.JSONField(
        null=True,
        blank=True
    )

    grn_number = models.CharField(
        max_length=100,
        null=True,
        blank=True
    )

    ocr_accuracy_score = models.FloatField(
        default=95.0
    )

    ocr_pages_processed = models.IntegerField(
        null=True,
        blank=True
    )

    ocr_cost = models.DecimalField(
        max_digits=10,
        decimal_places=4,
        null=True,
        blank=True
    )

    ai_input_tokens = models.IntegerField(
        null=True,
        blank=True
    )

    ai_output_tokens = models.IntegerField(
        null=True,
        blank=True
    )

    ai_total_tokens = models.IntegerField(
        null=True,
        blank=True
    )

    ai_cost = models.DecimalField(
        max_digits=10,
        decimal_places=5,
        null=True,
        blank=True
    )

    total_cost = models.DecimalField(
        max_digits=10,
        decimal_places=5,
        null=True,
        blank=True
    )

    def __str__(self):
        return self.invoice_number


class PaymentRequest(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('INITIATED', 'Initiated'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed')
    ]

    invoice = models.OneToOneField(
        Invoice,
        on_delete=models.CASCADE,
        related_name='payment_request'
    )

    payment_reference = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Payment Request for Invoice {self.invoice.invoice_number} ({self.status})"


class InvoiceApproval(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected')
    ]

    invoice = models.ForeignKey(
        Invoice,
        on_delete=models.CASCADE,
        related_name='approvals'
    )

    approver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice_1_approvals'
    )

    role = models.CharField(
        max_length=20,
        choices=ApprovalMatrix.ROLE_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    comments = models.TextField(
        blank=True,
        null=True
    )

    level = models.IntegerField(
        default=1
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"Approval for Invoice {self.invoice.invoice_number} - Level {self.level} ({self.status})"


class AuditLog(models.Model):
    invoice = models.ForeignKey(
        Invoice,
        on_delete=models.CASCADE,
        related_name='audit_logs',
        null=True,
        blank=True
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice_1_audit_logs'
    )

    action = models.CharField(
        max_length=255
    )

    details = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.action} at {self.created_at}"
