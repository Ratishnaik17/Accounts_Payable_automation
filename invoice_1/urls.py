from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    InvoiceViewSet,
    BulkUploadView,
    EmailIngestionView,
    ProcessOCRView,
    ValidateInvoiceView,
    TwoWayMatchView,
    ThreeWayMatchView,
    PaymentRequestViewSet,
    ProcessPaymentView,
    TriggerApprovalView,
    PendingApprovalsView,
    ApproveRejectView,
    AuditLogViewSet
)

router = DefaultRouter()
router.register(
    r'invoice_1_invoices',
    InvoiceViewSet,
    basename='invoice_1'
)
router.register(
    r'invoice_1_payments',
    PaymentRequestViewSet,
    basename='payment_1'
)
router.register(
    r'invoice_1_auditlogs',
    AuditLogViewSet,
    basename='auditlog_1'
)

urlpatterns = [
    path(
        'invoice_1_invoices/bulk-upload/',
        BulkUploadView.as_view(),
        name='bulk-upload-1'
    ),
    path(
        'invoice_1_invoices/email-ingestion/',
        EmailIngestionView.as_view(),
        name='email-ingestion-1'
    ),
    path(
        'invoice_1_invoices/<int:invoice_id>/process-ocr/',
        ProcessOCRView.as_view(),
        name='process-ocr-1'
    ),
    path(
        'invoice_1_invoices/<int:invoice_id>/validate/',
        ValidateInvoiceView.as_view(),
        name='validate-invoice-1'
    ),
    path(
        'invoice_1_invoices/<int:invoice_id>/two-way-match/',
        TwoWayMatchView.as_view(),
        name='two-way-match-1'
    ),
    path(
        'invoice_1_invoices/<int:invoice_id>/three-way-match/',
        ThreeWayMatchView.as_view(),
        name='three-way-match-1'
    ),
    path(
        'invoice_1_invoices/<int:invoice_id>/pay/',
        ProcessPaymentView.as_view(),
        name='process-payment-1'
    ),
    path(
        'invoice_1_approvals/trigger-approval/<int:invoice_id>/',
        TriggerApprovalView.as_view(),
        name='trigger-approval-1'
    ),
    path(
        'invoice_1_approvals/pending/',
        PendingApprovalsView.as_view(),
        name='pending-approvals-1'
    ),
    path(
        'invoice_1_approvals/<int:approval_id>/action/',
        ApproveRejectView.as_view(),
        name='approve-reject-1'
    ),
]

urlpatterns += router.urls
