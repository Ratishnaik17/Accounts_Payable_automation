from rest_framework import serializers
from .models import GRN, GRNLineItem


class GRNLineItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = GRNLineItem
        fields = [
            'id',
            'description',
            'quantity_received'
        ]


class GRNSerializer(serializers.ModelSerializer):

    items = GRNLineItemSerializer(
        many=True
    )

    class Meta:
        model = GRN
        fields = [
            'id',
            'grn_number',
            'purchase_order',
            'created_at',
            'items'
        ]

    def create(self, validated_data):

        items_data = validated_data.pop(
            'items',
            []
        )

        grn = GRN.objects.create(
            **validated_data
        )

        for item_data in items_data:

            GRNLineItem.objects.create(
                grn=grn,
                **item_data
            )

        return grn
