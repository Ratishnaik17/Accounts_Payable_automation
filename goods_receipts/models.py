from django.db import models

from purchase_orders.models import (
    PurchaseOrder
)


class GRN(models.Model):

    grn_number = models.CharField(
        max_length=100,
        unique=True
    )

    purchase_order = models.ForeignKey(
        PurchaseOrder,
        on_delete=models.CASCADE,
        related_name="grns"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.grn_number


class GRNLineItem(models.Model):

    grn = models.ForeignKey(
        GRN,
        on_delete=models.CASCADE,
        related_name="items"
    )

    description = models.CharField(
        max_length=255
    )

    quantity_received = models.IntegerField()

    def __str__(self):
        return self.description
