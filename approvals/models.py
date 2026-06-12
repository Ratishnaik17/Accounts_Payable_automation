from django.db import models
from django.conf import settings
from invoices.models import Invoice


class ApprovalMatrix(models.Model):

    ROLE_CHOICES = [
        ('ADMIN', 'Admin'),
        ('AP_EXECUTIVE', 'AP Executive'),
        ('MANAGER', 'Manager'),
        ('FINANCE_HEAD', 'Finance Head'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES
    )

    min_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0.00
    )

    max_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    level = models.IntegerField(
        default=1
    )

    def __str__(self):
        return f"Level {self.level}: {self.role} (>= {self.min_amount})"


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
        related_name='invoice_approvals'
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
        related_name='audit_logs'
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
