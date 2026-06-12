from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import Vendor
from .serializers import VendorSerializer


from rest_framework.decorators import action
from rest_framework.response import Response


class VendorViewSet(viewsets.ModelViewSet):

    queryset = Vendor.objects.all().order_by('-created_at')
    serializer_class = VendorSerializer

    permission_classes = [IsAuthenticated]

    @action(detail=True, methods=['post'], url_path='approve-onboarding')
    def approve_onboarding(self, request, pk=None):
        vendor = self.get_object()
        vendor.status = 'APPROVED'
        vendor.save()
        return Response({
            "status": "onboarding approved",
            "vendor_name": vendor.vendor_name,
            "vendor_status": vendor.status
        })

    @action(detail=True, methods=['post'], url_path='reject-onboarding')
    def reject_onboarding(self, request, pk=None):
        vendor = self.get_object()
        vendor.status = 'REJECTED'
        vendor.save()
        return Response({
            "status": "onboarding rejected",
            "vendor_name": vendor.vendor_name,
            "vendor_status": vendor.status
        })