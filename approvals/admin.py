from django.contrib import admin
from .models import ApprovalMatrix, InvoiceApproval, AuditLog

admin.site.register(ApprovalMatrix)
admin.site.register(InvoiceApproval)
admin.site.register(AuditLog)
