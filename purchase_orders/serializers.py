from rest_framework import serializers
from .models import PurchaseOrder, POLineItem


class POLineItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = POLineItem
        fields = [
            'id',
            'description',
            'quantity',
            'unit_price'
        ]


class PurchaseOrderSerializer(serializers.ModelSerializer):

    items = POLineItemSerializer(
        many=True
    )

    class Meta:
        model = PurchaseOrder
        fields = [
            'id',
            'po_number',
            'vendor',
            'total_amount',
            'created_at',
            'items'
        ]

    def create(self, validated_data):

        items_data = validated_data.pop(
            'items',
            []
        )

        po = PurchaseOrder.objects.create(
            **validated_data
        )

        for item_data in items_data:

            POLineItem.objects.create(
                purchase_order=po,
                **item_data
            )

        return po
