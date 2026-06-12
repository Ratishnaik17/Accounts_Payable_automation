from django.contrib import admin
from .models import Invoice, PaymentRequest

admin.site.register(Invoice)
admin.site.register(PaymentRequest)
