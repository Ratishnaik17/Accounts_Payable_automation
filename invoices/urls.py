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
    ProcessPaymentView
)

router = DefaultRouter()

router.register(
    r'invoices',
    InvoiceViewSet,
    basename='invoice'
)
router.register(
    r'payments',
    PaymentRequestViewSet,
    basename='payment'
)

urlpatterns = [
    path(
        'invoices/bulk-upload/',
        BulkUploadView.as_view(),
        name='bulk-upload'
    ),

    path(
        'invoices/email-ingestion/',
        EmailIngestionView.as_view(),
        name='email-ingestion'
    ),

    path(
        'invoices/<int:invoice_id>/process-ocr/',
        ProcessOCRView.as_view(),
        name='process-ocr'
    ),

    path(
        'invoices/<int:invoice_id>/validate/',
        ValidateInvoiceView.as_view(),
        name='validate-invoice'
    ),

    path(
        'invoices/<int:invoice_id>/two-way-match/',
        TwoWayMatchView.as_view(),
        name='two-way-match'
    ),
    path(
        'invoices/<int:invoice_id>/three-way-match/',
        ThreeWayMatchView.as_view(),
        name='three-way-match'
    ),
    path(
        'invoices/<int:invoice_id>/pay/',
        ProcessPaymentView.as_view(),
        name='process-payment'
    ),
]

urlpatterns += router.urls