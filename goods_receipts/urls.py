from rest_framework.routers import DefaultRouter
from .views import GRNViewSet

router = DefaultRouter()
router.register(r'goods-receipts', GRNViewSet)

urlpatterns = router.urls
