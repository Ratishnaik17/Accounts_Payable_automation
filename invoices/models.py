from django.db import models
from django.conf import settings
from vendors.models import Vendor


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
        related_name='invoices'
    )

    invoice_number = models.CharField(
        max_length=100,
        unique=True
    )

    invoice_date = models.DateField()

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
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
        on_delete=models.CASCADE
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