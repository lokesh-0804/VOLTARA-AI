from pathlib import Path
import uuid

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db import connection
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Environment, Equipment, EnergyReading, DatasetUpload
from .serializers import (
    EnvironmentSerializer,
    EquipmentSerializer,
    EnergyReadingSerializer,
    DatasetUploadListSerializer,
    DatasetUploadDetailSerializer,
)
from .services.dataset_pipeline import (
    load_dataframe,
    extract_preview_data,
    validate_dataframe,
    preprocess_dataframe,
    compute_energy_analytics,
    prepare_ml_metadata,
    save_processed_dataset,
)
from .services.energy_assistant import query_nvidia_assistant


@api_view(['GET'])
def api_root(request):
    """Root endpoint listing available VOLTARA AI backend routes."""
    return Response(
        {
            'service': 'VOLTARA AI Backend',
            'status': 'running',
            'frontend_url': 'http://localhost:5173',
            'endpoints': {
                'health': '/api/health/',
                'environments': '/api/environments/',
                'equipment': '/api/equipment/',
                'readings': '/api/readings/',
                'datasets': '/api/datasets/',
                'dataset_upload': '/api/datasets/upload/',
                'admin': '/admin/',
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(['GET'])
def health_check(request):
    """Basic health-check endpoint verifying API and database connectivity."""
    db_status = 'connected'
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
    except Exception as exc:
        db_status = f'error: {exc}'
        return Response(
            {
                'status': 'unhealthy',
                'service': 'VOLTARA AI Backend',
                'database': db_status,
                'timestamp': timezone.now().isoformat(),
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    env_count = 0
    ds_count = 0
    try:
        env_count = Environment.objects.count()
        ds_count = DatasetUpload.objects.count()
    except Exception:
        db_status = 'connected (migrations pending)'

    return Response(
        {
            'status': 'healthy',
            'service': 'VOLTARA AI Backend',
            'database': db_status,
            'environments_count': env_count,
            'datasets_count': ds_count,
            'timestamp': timezone.now().isoformat(),
        },
        status=status.HTTP_200_OK,
    )


class EnvironmentViewSet(viewsets.ModelViewSet):
    """CRUD API for monitored environments."""

    queryset = Environment.objects.all()
    serializer_class = EnvironmentSerializer


class EquipmentViewSet(viewsets.ModelViewSet):
    """CRUD API for simulated equipment."""

    queryset = Equipment.objects.select_related('environment').all()
    serializer_class = EquipmentSerializer


class EnergyReadingViewSet(viewsets.ModelViewSet):
    """CRUD API for energy consumption readings."""

    queryset = EnergyReading.objects.select_related('environment', 'equipment').all()
    serializer_class = EnergyReadingSerializer


class DatasetUploadViewSet(viewsets.ReadOnlyModelViewSet):
    """List, retrieve, and delete uploaded datasets."""

    queryset = DatasetUpload.objects.select_related('environment').all()

    def get_serializer_class(self):
        if self.action == 'list':
            return DatasetUploadListSerializer
        return DatasetUploadDetailSerializer

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.file and Path(instance.file.path).exists():
            Path(instance.file.path).unlink(missing_ok=True)
        if instance.processed_file_path and Path(instance.processed_file_path).exists():
            Path(instance.processed_file_path).unlink(missing_ok=True)
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@parser_classes([MultiPartParser, FormParser])
def upload_and_analyze_dataset(request):
    """
    Upload a CSV or XLSX dataset, validate schema & data quality,
    preprocess with Pandas/NumPy, compute energy analytics, and prepare ML metadata.
    """
    uploaded_file = request.FILES.get('file')
    if not uploaded_file:
        return Response(
            {'error': 'No file provided. Please attach a CSV or XLSX file under the "file" field.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    original_name = Path(uploaded_file.name).name
    ext = Path(original_name).suffix.lower().lstrip('.')
    if ext not in ('csv', 'xlsx'):
        return Response(
            {'error': f'Unsupported file extension ".{ext}". Please upload a .csv or .xlsx file.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    environment = None
    env_id = request.data.get('environment_id')
    if env_id:
        try:
            environment = Environment.objects.get(pk=env_id)
        except (Environment.DoesNotExist, ValueError):
            return Response(
                {'error': f'Environment with id={env_id} was not found.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

    dataset_name = request.data.get('name') or Path(original_name).stem
    safe_stem = f"{uuid.uuid4().hex[:10]}_{Path(original_name).stem}"

    # Create DB record and save raw file safely
    dataset_record = DatasetUpload(
        name=dataset_name,
        original_filename=original_name,
        file_format=ext,
        environment=environment,
    )
    dataset_record.file.save(f"{safe_stem}.{ext}", uploaded_file, save=True)

    try:
        raw_df = load_dataframe(dataset_record.file.path, ext)
        validation_summary = validate_dataframe(raw_df)

        if not validation_summary['is_valid']:
            dataset_record.validation_status = 'invalid'
            dataset_record.validation_summary = validation_summary
            dataset_record.row_count = validation_summary['total_rows_raw']
            dataset_record.save()
            return Response(
                {
                    'error': 'Dataset validation failed.',
                    'dataset': DatasetUploadDetailSerializer(dataset_record).data,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        preview_data = extract_preview_data(raw_df, limit=50)
        processed_df, preprocessing_summary = preprocess_dataframe(raw_df)
        analytics_summary = compute_energy_analytics(processed_df, preview_data=preview_data)
        ml_preparation = prepare_ml_metadata(processed_df)

        processed_dir = Path(settings.MEDIA_ROOT) / 'datasets' / 'processed'
        processed_path = save_processed_dataset(processed_df, processed_dir, safe_stem)

        dataset_record.processed_file_path = processed_path
        dataset_record.row_count = preprocessing_summary['final_rows']
        dataset_record.validation_status = validation_summary['status']
        dataset_record.validation_summary = validation_summary
        dataset_record.preprocessing_summary = preprocessing_summary
        dataset_record.analytics_summary = analytics_summary
        dataset_record.ml_preparation = ml_preparation
        dataset_record.model_status = ml_preparation['model_status']
        dataset_record.save()

        return Response(
            DatasetUploadDetailSerializer(dataset_record).data,
            status=status.HTTP_201_CREATED,
        )

    except Exception as exc:
        dataset_record.validation_status = 'invalid'
        dataset_record.validation_summary = {
            'status': 'invalid',
            'is_valid': False,
            'errors': [str(exc)],
            'warnings': [],
        }
        dataset_record.save()
        return Response(
            {
                'error': f'Failed to process dataset: {exc}',
                'dataset': DatasetUploadDetailSerializer(dataset_record).data,
            },
            status=status.HTTP_400_BAD_REQUEST,
        )


@api_view(['POST'])
def assistant_chat(request):
    """Intelligent Energy Assistant endpoint powered by NVIDIA AI API and uploaded datasets."""
    message = (request.data.get('message') or '').strip()
    if not message:
        return Response(
            {'error': 'Please enter a message for the Energy Assistant.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    dataset = None
    dataset_id = request.data.get('dataset_id')
    if dataset_id:
        dataset = DatasetUpload.objects.filter(pk=dataset_id).exclude(validation_status='invalid').first()
    if not dataset:
        dataset = DatasetUpload.objects.exclude(validation_status='invalid').first()

    history = request.data.get('history') or []
    try:
        result = query_nvidia_assistant(message=message, dataset=dataset, history=history)
        return Response(
            {
                'reply': result['reply'],
                'model': result['model'],
                'dataset_used': result['dataset_used'],
                'timestamp': timezone.now().isoformat(),
            },
            status=status.HTTP_200_OK,
        )
    except RuntimeError as exc:
        return Response(
            {'error': str(exc)},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


@api_view(['POST'])
def register_user(request):
    """Register a new VOLTARA AI user account and issue an API token."""
    name = (request.data.get('name') or '').strip()
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if not email or '@' not in email:
        return Response(
            {'error': 'Please provide a valid email address.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(password) < 6:
        return Response(
            {'error': 'Password must be at least 6 characters long.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        return Response(
            {'error': 'An account with this email already exists. Please log in.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    display_name = name or email.split('@')[0]
    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=display_name[:150],
    )
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            'token': token.key,
            'user': {
                'id': user.id,
                'name': user.first_name or user.username,
                'email': user.email,
            },
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
def login_user(request):
    """Authenticate an existing user by email and password and return their API token."""
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if not email or not password:
        return Response(
            {'error': 'Email and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=email, password=password)
    if not user:
        matched = User.objects.filter(email=email).first()
        if matched:
            user = authenticate(username=matched.username, password=password)

    if not user:
        return Response(
            {'error': 'Invalid email or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {
            'token': token.key,
            'user': {
                'id': user.id,
                'name': user.first_name or user.username,
                'email': user.email,
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """Return the currently authenticated user's profile."""
    user = request.user
    return Response(
        {
            'id': user.id,
            'name': user.first_name or user.username,
            'email': user.email or user.username,
        },
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_user(request):
    """Revoke the user's active authentication token."""
    Token.objects.filter(user=request.user).delete()
    return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)
