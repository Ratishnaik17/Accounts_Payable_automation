from rest_framework import serializers
from .models import ApprovalMatrix, InvoiceApproval, AuditLog


class ApprovalMatrixSerializer(serializers.ModelSerializer):

    class Meta:
        model = ApprovalMatrix
        fields = '__all__'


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
