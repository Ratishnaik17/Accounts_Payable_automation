from django.contrib import admin

from .models import (
    GRN,
    GRNLineItem
)

admin.site.register(GRN)
admin.site.register(GRNLineItem)
