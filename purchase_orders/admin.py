from django.contrib import admin
from .models import PurchaseOrder, POLineItem

admin.site.register(PurchaseOrder)
admin.site.register(POLineItem)
