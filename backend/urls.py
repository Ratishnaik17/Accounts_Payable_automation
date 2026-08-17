from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/auth/', include('accounts.urls')),

    path('api/', include('vendors.urls')),
    path('api/', include('invoices.urls')),
    path('api/', include('invoice_1.urls')),
    path('api/', include('purchase_orders.urls')),
    path('api/', include('goods_receipts.urls')),
    path('api/', include('approvals.urls')),
    path('api/', include('dashboard.urls')),
    path('api/', include('reports.urls')),
]
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )