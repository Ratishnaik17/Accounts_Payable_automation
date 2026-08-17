from rest_framework import serializers
from .models import Invoice, PaymentRequest, InvoiceApproval, AuditLog

class InvoiceSerializer(serializers.ModelSerializer):
    required_approvals = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = "__all__"
        read_only_fields = (
            'uploaded_by',
            'status',
            'created_at'
        )

    def get_required_approvals(self, obj):
        try:
            amount = float(obj.amount)
        except Exception:
            amount = 0.0

        from approvals.models import ApprovalMatrix
        steps = (
            ApprovalMatrix.objects
            .filter(min_amount__lte=amount)
            .order_by('level')
        )
        if not steps.exists():
            return [{"level": 1, "role": "MANAGER"}]
        return [{"level": step.level, "role": step.role} for step in steps]

    def validate_invoice_file(self, value):
        allowed_extensions = [
            '.pdf',
            '.jpg',
            '.jpeg',
            '.png',
            '.tiff'
        ]
        filename = value.name.lower()
        if not any(
            filename.endswith(ext)
            for ext in allowed_extensions
        ):
            raise serializers.ValidationError(
                "Only PDF, JPG, JPEG, PNG and TIFF files are allowed."
            )
        return value


class PaymentRequestSerializer(serializers.ModelSerializer):
    invoice_number = serializers.CharField(
        source='invoice.invoice_number',
        read_only=True
    )
    vendor_name = serializers.CharField(
        source='invoice.vendor.vendor_name',
        read_only=True
    )

    class Meta:
        model = PaymentRequest
        fields = [
            'id',
            'invoice',
            'invoice_number',
            'vendor_name',
            'payment_reference',
            'status',
            'amount',
            'created_at',
            'updated_at'
        ]


class InvoiceApprovalSerializer(serializers.ModelSerializer):
    approver_username = serializers.CharField(
        source='approver.username',
        read_only=True
    )
    invoice_number = serializers.CharField(
        source='invoice.invoice_number',
        read_only=True
    )
    invoice_amount = serializers.DecimalField(
        source='invoice.amount',
        max_digits=12,
        decimal_places=2,
        read_only=True
    )
    vendor_name = serializers.CharField(
        source='invoice.vendor.vendor_name',
        read_only=True
    )

    class Meta:
        model = InvoiceApproval
        fields = [
            'id',
            'invoice',
            'invoice_number',
            'invoice_amount',
            'vendor_name',
            'approver',
            'approver_username',
            'role',
            'status',
            'comments',
            'level',
            'created_at',
            'updated_at'
        ]


class AuditLogSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = AuditLog
        fields = [
            'id',
            'invoice',
            'user',
            'username',
            'action',
            'details',
            'created_at'
        ]
