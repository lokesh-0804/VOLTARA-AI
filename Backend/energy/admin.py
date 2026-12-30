from django.contrib import admin
from .models import Environment, Equipment, EnergyReading, DatasetUpload


@admin.register(Environment)
class EnvironmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'environment_type', 'peak_capacity_kw', 'is_active', 'created_at')
    list_filter = ('environment_type', 'is_active')
    search_fields = ('name', 'location')


@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'environment', 'category', 'rated_power_kw', 'is_critical', 'status')
    list_filter = ('is_critical', 'status', 'category')
    search_fields = ('name',)


@admin.register(EnergyReading)
class EnergyReadingAdmin(admin.ModelAdmin):
    list_display = ('id', 'environment', 'equipment', 'timestamp', 'power_kw', 'occupancy', 'electricity_price', 'is_anomaly')
    list_filter = ('is_anomaly', 'environment')


@admin.register(DatasetUpload)
class DatasetUploadAdmin(admin.ModelAdmin):
    list_display = ('id', 'original_filename', 'file_format', 'row_count', 'validation_status', 'model_status', 'uploaded_at')
    list_filter = ('validation_status', 'file_format', 'model_status')
    search_fields = ('original_filename', 'name')
