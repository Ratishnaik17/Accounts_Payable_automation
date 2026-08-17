from approvals.models import ApprovalMatrix
from invoice_1.models import InvoiceApproval, AuditLog

def trigger_approval_workflow(invoice, user):
    # Clear existing approvals if any (to avoid duplicates if re-triggering)
    invoice.approvals.all().delete()

    # Fallback to float formatting of amount
    try:
        amount = float(invoice.amount)
    except Exception:
        amount = 0.0

    # Find matching matrix entries
    steps = (
        ApprovalMatrix.objects
        .filter(min_amount__lte=amount)
        .order_by('level')
    )

    if not steps.exists():
        # Fallback: Default to Manager approval
        InvoiceApproval.objects.create(
            invoice=invoice,
            role='MANAGER',
            level=1,
            status='PENDING'
        )
    else:
        for step in steps:
            InvoiceApproval.objects.create(
                invoice=invoice,
                role=step.role,
                level=step.level,
                status='PENDING'
            )

    # Log action
    AuditLog.objects.create(
        invoice=invoice,
        user=user,
        action="APPROVAL_TRIGGERED",
        details=f"Approval workflow triggered for amount: {amount}"
    )

    invoice.status = 'PROCESSING'
    invoice.save()

    return invoice.approvals.all().order_by('level')
