from django.urls import path
from .views import (
    APAgingReportView,
    InvoiceStatusReportView,
    ExceptionReportView,
    AuditLogsReportView,
    GSTTaxReportView
)

urlpatterns = [
    path(
        'reports/ap-aging/',
        APAgingReportView.as_view(),
        name='report-ap-aging'
    ),
    path(
        'reports/invoice-status/',
        InvoiceStatusReportView.as_view(),
        name='report-invoice-status'
    ),
    path(
        'reports/exceptions/',
        ExceptionReportView.as_view(),
        name='report-exceptions'
    ),
    path(
        'reports/audit-logs/',
        AuditLogsReportView.as_view(),
        name='report-audit-logs'
    ),
    path(
        'reports/gst-tax/',
        GSTTaxReportView.as_view(),
        name='report-gst-tax'
    ),
]
