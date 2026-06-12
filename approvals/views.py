from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import ApprovalMatrix, InvoiceApproval, AuditLog
from .serializers import (
    ApprovalMatrixSerializer,
    InvoiceApprovalSerializer,
    AuditLogSerializer
)
from invoices.models import Invoice
from approvals.services.workflow_service import trigger_approval_workflow


class ApprovalMatrixViewSet(viewsets.ModelViewSet):

    queryset = ApprovalMatrix.objects.all().order_by('level')
    serializer_class = ApprovalMatrixSerializer
    permission_classes = [IsAuthenticated]


class TriggerApprovalView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, invoice_id):

        try:
            invoice = Invoice.objects.get(
                id=invoice_id
            )
        except Invoice.DoesNotExist:
            return Response(
                {"error": "Invoice not found"},
                status=404
            )

        approvals = trigger_approval_workflow(invoice, request.user)

        return Response({
            "message": "Approval workflow triggered successfully",
            "invoice_id": invoice.id,
            "steps": InvoiceApprovalSerializer(
                approvals,
                many=True
            ).data
        })


class PendingApprovalsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user_role = getattr(
            request.user,
            'role',
            None
        )

        if not user_role:

            return Response(
                {"error": "User role not specified"},
                status=400
            )

        # Fetch pending approvals where the role matches the user's role
        # and the invoice is in processing state
        pending = (
            InvoiceApproval.objects
            .filter(
                status='PENDING',
                role=user_role,
                invoice__status='PROCESSING'
            )
            .order_by('level')
        )

        # We also need to ensure that they only see the current active level of approval.
        # e.g., if there is level 1 (MANAGER) and level 2 (FINANCE_HEAD),
        # FINANCE_HEAD should only see it once level 1 is APPROVED.
        active_pending = []

        for app in pending:

            # Check if there is any lower level approval that is still pending
            has_lower_pending = (
                InvoiceApproval.objects
                .filter(
                    invoice=app.invoice,
                    level__lt=app.level,
                    status='PENDING'
                )
                .exists()
            )

            if not has_lower_pending:
                active_pending.append(app)

        return Response(
            InvoiceApprovalSerializer(
                active_pending,
                many=True
            ).data
        )


class ApproveRejectView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, approval_id):

        action = request.data.get("action")
        comments = request.data.get(
            "comments",
            ""
        )

        if action not in ["APPROVE", "REJECT"]:

            return Response(
                {"error": "action must be 'APPROVE' or 'REJECT'"},
                status=400
            )

        try:

            approval = InvoiceApproval.objects.get(
                id=approval_id
            )

        except InvoiceApproval.DoesNotExist:

            return Response(
                {"error": "Approval step not found"},
                status=404
            )

        if approval.status != 'PENDING':

            return Response(
                {"error": "This step has already been processed"},
                status=400
            )

        user_role = getattr(
            request.user,
            'role',
            None
        )

        if user_role != approval.role and user_role != 'ADMIN':

            return Response(
                {"error": f"You do not have the required role ({approval.role}) to perform this action"},
                status=403
            )

        # Check if lower levels are approved first
        has_lower_pending = (
            InvoiceApproval.objects
            .filter(
                invoice=approval.invoice,
                level__lt=approval.level,
                status='PENDING'
            )
            .exists()
        )

        if has_lower_pending:

            return Response(
                {"error": "Prior approval levels are still pending"},
                status=400
            )

        invoice = approval.invoice

        if action == "APPROVE":

            approval.status = "APPROVED"
            approval.approver = request.user
            approval.comments = comments
            approval.save()

            AuditLog.objects.create(
                invoice=invoice,
                user=request.user,
                action="INVOICE_APPROVED_STEP",
                details=f"Level {approval.level} ({approval.role}) approved. Comments: {comments}"
            )

            # Check if all levels are now approved
            remaining_pending = (
                InvoiceApproval.objects
                .filter(
                    invoice=invoice,
                    status='PENDING'
                )
                .exists()
            )

            if not remaining_pending:

                invoice.status = 'APPROVED'
                invoice.save()

                from invoices.models import PaymentRequest
                PaymentRequest.objects.get_or_create(
                    invoice=invoice,
                    defaults={
                        'amount': invoice.amount,
                        'status': 'PENDING'
                    }
                )

                AuditLog.objects.create(
                    invoice=invoice,
                    user=None,
                    action="INVOICE_FULLY_APPROVED",
                    details="All approval levels completed. Invoice marked as APPROVED and Payment Request created."
                )

        elif action == "REJECT":

            approval.status = "REJECTED"
            approval.approver = request.user
            approval.comments = comments
            approval.save()

            # Mark all other pending stages for this invoice as rejected as well
            InvoiceApproval.objects.filter(
                invoice=invoice,
                status='PENDING'
            ).update(
                status='REJECTED',
                comments="Rejected at previous level"
            )

            invoice.status = 'REJECTED'
            invoice.save()

            AuditLog.objects.create(
                invoice=invoice,
                user=request.user,
                action="INVOICE_REJECTED",
                details=f"Rejected at Level {approval.level} by {request.user.username}. Comments: {comments}"
            )

        return Response({
            "message": f"Invoice {action.lower()}d successfully",
            "approval_status": approval.status,
            "invoice_status": invoice.status
        })


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = AuditLog.objects.all().order_by('-created_at')
    serializer_class = AuditLogSerializer
    permission_classes = [IsAuthenticated]
