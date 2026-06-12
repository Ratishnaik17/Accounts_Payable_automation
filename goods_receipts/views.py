from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import GRN
from .serializers import GRNSerializer


class GRNViewSet(viewsets.ModelViewSet):

    queryset = GRN.objects.all().order_by('-created_at')
    serializer_class = GRNSerializer
    permission_classes = [IsAuthenticated]
