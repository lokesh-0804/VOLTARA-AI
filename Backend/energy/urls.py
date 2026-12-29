from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    health_check,
    upload_and_analyze_dataset,
    assistant_chat,
    EnvironmentViewSet,
    EquipmentViewSet,
    EnergyReadingViewSet,
    DatasetUploadViewSet,
)

router = DefaultRouter()
router.register(r'environments', EnvironmentViewSet, basename='environment')
router.register(r'equipment', EquipmentViewSet, basename='equipment')
router.register(r'readings', EnergyReadingViewSet, basename='reading')
router.register(r'datasets', DatasetUploadViewSet, basename='dataset')

urlpatterns = [
    path('health/', health_check, name='health-check'),
    path('datasets/upload/', upload_and_analyze_dataset, name='dataset-upload'),
    path('assistant/chat/', assistant_chat, name='assistant-chat'),
    path('', include(router.urls)),
]
