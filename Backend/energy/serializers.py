from rest_framework import serializers
from .models import Environment, Equipment, EnergyReading, DatasetUpload


class EnvironmentSerializer(serializers.ModelSerializer):
    """Serializer for monitored facility environments."""

    class Meta:
        model = Environment
        fields = [
            'id',
            'name',
            'environment_type',
            'location',
            'peak_capacity_kw',
            'is_active',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class EquipmentSerializer(serializers.ModelSerializer):
    """Serializer for simulated equipment."""

    class Meta:
        model = Equipment
        fields = [
            'id',
            'environment',
            'name',
            'category',
            'rated_power_kw',
            'is_critical',
            'status',
        ]
        read_only_fields = ['id']


class EnergyReadingSerializer(serializers.ModelSerializer):
    """Serializer for electricity consumption readings."""

    class Meta:
        model = EnergyReading
        fields = [
            'id',
            'environment',
            'equipment',
            'timestamp',
            'power_kw',
            'occupancy',
            'electricity_price',
            'is_anomaly',
        ]
        read_only_fields = ['id']


class DatasetUploadListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing uploaded datasets."""

    environment_name = serializers.CharField(source='environment.name', read_only=True, default=None)

    class Meta:
        model = DatasetUpload
        fields = [
            'id',
            'name',
            'original_filename',
            'file_format',
            'environment',
            'environment_name',
            'row_count',
            'validation_status',
            'model_status',
            'uploaded_at',
        ]


class DatasetUploadDetailSerializer(serializers.ModelSerializer):
    """Full serializer returning validation, preprocessing, analytics, and ML preparation."""

    environment_name = serializers.CharField(source='environment.name', read_only=True, default=None)

    class Meta:
        model = DatasetUpload
        fields = [
            'id',
            'name',
            'original_filename',
            'file_format',
            'environment',
            'environment_name',
            'row_count',
            'validation_status',
            'validation_summary',
            'preprocessing_summary',
            'analytics_summary',
            'ml_preparation',
            'model_status',
            'uploaded_at',
        ]
