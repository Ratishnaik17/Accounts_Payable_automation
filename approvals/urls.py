from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import (
    ApprovalMatrixViewSet,
    TriggerApprovalView,
    PendingApprovalsView,
    ApproveRejectView,
    AuditLogViewSet
)

router = DefaultRouter()
router.register(
    r'approvals/matrix',
    ApprovalMatrixViewSet,
    basename='approval-matrix'
)
router.register(
    r'approvals/audit-logs',
    AuditLogViewSet,
    basename='audit-log'
)

urlpatterns = [
    path(
        'approvals/trigger-approval/<int:invoice_id>/',
        TriggerApprovalView.as_view(),
        name='trigger-approval'
    ),
    path(
        'approvals/pending/',
        PendingApprovalsView.as_view(),
        name='pending-approvals'
    ),
    path(
        'approvals/<int:approval_id>/action/',
        ApproveRejectView.as_view(),
        name='approve-reject'
    ),
]

urlpatterns += router.urls
