from django.db import models


class Environment(models.Model):
    """Represents a monitored facility or urban zone."""

    ENVIRONMENT_TYPES = [
        ('factory', 'Industrial Factory'),
        ('government', 'Government Building'),
        ('hospital', 'Hospital'),
        ('commercial', 'Commercial Building'),
        ('smart_city', 'Smart City'),
    ]

    name = models.CharField(max_length=150, unique=True)
    environment_type = models.CharField(max_length=30, choices=ENVIRONMENT_TYPES)
    location = models.CharField(max_length=150, blank=True, default='')
    peak_capacity_kw = models.FloatField(default=1000.0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.get_environment_type_display()})"


class Equipment(models.Model):
    """Represents a simulated piece of electrical equipment within an environment."""

    STATUS_CHOICES = [
        ('on', 'On'),
        ('off', 'Off'),
        ('eco', 'Eco Mode'),
    ]

    environment = models.ForeignKey(
        Environment,
        on_delete=models.CASCADE,
        related_name='equipment',
    )
    name = models.CharField(max_length=150)
    category = models.CharField(max_length=100, default='General')
    rated_power_kw = models.FloatField(default=10.0)
    is_critical = models.BooleanField(
        default=False,
        help_text='Critical equipment (e.g., hospital life support) must never be switched off.',
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='on')

    class Meta:
        ordering = ['environment', 'name']
        unique_together = ('environment', 'name')

    def __str__(self):
        critical_tag = ' [CRITICAL]' if self.is_critical else ''
        return f"{self.name}{critical_tag} - {self.environment.name}"


class EnergyReading(models.Model):
    """Stores time-series electricity consumption and contextual features."""

    environment = models.ForeignKey(
        Environment,
        on_delete=models.CASCADE,
        related_name='readings',
    )
    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='readings',
    )
    timestamp = models.DateTimeField(db_index=True)
    power_kw = models.FloatField()
    occupancy = models.FloatField(default=0.0)
    electricity_price = models.FloatField(default=0.12)
    is_anomaly = models.BooleanField(default=False)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.environment.name} @ {self.timestamp}: {self.power_kw} kW"


class DatasetUpload(models.Model):
    """Stores uploaded CSV/XLSX energy datasets and their backend analysis results."""

    VALIDATION_CHOICES = [
        ('valid', 'Valid'),
        ('warnings', 'Valid with Warnings'),
        ('invalid', 'Invalid'),
    ]

    name = models.CharField(max_length=255)
    original_filename = models.CharField(max_length=255)
    file = models.FileField(upload_to='datasets/raw/')
    processed_file_path = models.CharField(max_length=500, blank=True, default='')
    file_format = models.CharField(max_length=10)
    environment = models.ForeignKey(
        Environment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='datasets',
    )
    row_count = models.IntegerField(default=0)
    validation_status = models.CharField(
        max_length=20,
        choices=VALIDATION_CHOICES,
        default='valid',
    )
    validation_summary = models.JSONField(default=dict, blank=True)
    preprocessing_summary = models.JSONField(default=dict, blank=True)
    analytics_summary = models.JSONField(default=dict, blank=True)
    ml_preparation = models.JSONField(default=dict, blank=True)
    model_status = models.CharField(max_length=50, default='training_required')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.original_filename} ({self.row_count} rows - {self.validation_status})"
