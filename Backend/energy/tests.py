import io
import pandas as pd
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Environment, Equipment, DatasetUpload


class HealthCheckTests(APITestCase):
    """Tests for the backend health-check endpoint."""

    def test_health_check_returns_healthy(self):
        url = reverse('health-check')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'healthy')
        self.assertEqual(response.data['database'], 'connected')


class EnvironmentApiTests(APITestCase):
    """Basic CRUD tests for environments and critical equipment."""

    def test_create_environment_and_critical_equipment(self):
        env = Environment.objects.create(
            name='City General Hospital',
            environment_type='hospital',
            location='Metro Center',
            peak_capacity_kw=2500.0,
        )
        eq = Equipment.objects.create(
            environment=env,
            name='ICU Life Support Grid',
            category='Medical',
            rated_power_kw=120.0,
            is_critical=True,
        )
        self.assertTrue(eq.is_critical)
        response = self.client.get('/api/environments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


class DatasetUploadAndAnalysisTests(APITestCase):
    """Tests for CSV/XLSX upload, validation, preprocessing, and real analytics."""

    def test_csv_upload_with_duplicates_and_missing_values(self):
        csv_content = (
            "timestamp,power_kw,occupancy,equipment,temperature,electricity_price\n"
            "2026-12-01 00:00:00,100.0,20,Chiller-01,22.5,0.10\n"
            "2026-12-01 01:00:00,150.0,25,Chiller-01,22.0,0.10\n"
            "2026-12-01 01:00:00,150.0,25,Chiller-01,22.0,0.10\n"
            "2026-12-01 02:00:00,,30,Lighting-A,21.5,0.12\n"
            "2026-12-01 03:00:00,200.0,40,Lighting-A,21.0,0.15\n"
        )
        uploaded = SimpleUploadedFile(
            'test_energy.csv',
            csv_content.encode('utf-8'),
            content_type='text/csv',
        )
        response = self.client.post('/api/datasets/upload/', {'file': uploaded}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        data = response.data
        self.assertEqual(data['validation_status'], 'warnings')
        self.assertEqual(data['row_count'], 4)  # 1 duplicate removed
        self.assertEqual(data['model_status'], 'training_required')
        self.assertFalse(data['ml_preparation']['models_trained'])

        # Analytics should reflect real interval-based kWh (100 + 150 + 175 + 200 = 625 kWh for 1h intervals)
        analytics = data['analytics_summary']
        self.assertEqual(analytics['total_energy_kwh'], 625.0)
        self.assertEqual(analytics['max_power_kw'], 200.0)
        self.assertEqual(analytics['min_power_kw'], 100.0)
        self.assertEqual(len(analytics['equipment_breakdown']), 2)
        self.assertEqual(len(analytics['preview_data']['rows']), 5)

        # Clean up created files
        record = DatasetUpload.objects.get(pk=data['id'])
        self.client.delete(f'/api/datasets/{record.id}/')

    def test_xlsx_upload_valid_dataset(self):
        df = pd.DataFrame({
            'timestamp': pd.date_range('2026-12-01', periods=24, freq='h'),
            'power_kw': [100 + i * 5 for i in range(24)],
            'electricity_price': [0.12] * 24,
        })
        buffer = io.BytesIO()
        df.to_excel(buffer, index=False, engine='openpyxl')
        buffer.seek(0)

        uploaded = SimpleUploadedFile(
            'hourly_test.xlsx',
            buffer.read(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        )
        response = self.client.post('/api/datasets/upload/', {'file': uploaded}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['validation_status'], 'valid')
        self.assertEqual(response.data['row_count'], 24)
        self.assertTrue(response.data['ml_preparation']['readiness']['demand_forecasting']['ready'])
        self.client.delete(f"/api/datasets/{response.data['id']}/")

    def test_half_hour_interval_kwh_calculation(self):
        """Verify kWh uses actual time intervals (0.5h) rather than summing kW."""
        csv_content = (
            "timestamp,power_kw,electricity_price\n"
            "2026-12-01 00:00:00,100.0,0.10\n"
            "2026-12-01 00:30:00,200.0,0.10\n"
            "2026-12-01 01:00:00,100.0,0.20\n"
        )
        uploaded = SimpleUploadedFile(
            'half_hour.csv',
            csv_content.encode('utf-8'),
            content_type='text/csv',
        )
        response = self.client.post('/api/datasets/upload/', {'file': uploaded}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        analytics = response.data['analytics_summary']
        # Each 0.5h interval: (100*0.5) + (200*0.5) + (100*0.5) = 200.0 kWh (NOT 400)
        self.assertEqual(analytics['total_energy_kwh'], 200.0)
        # Cost: 50*0.10 + 100*0.10 + 50*0.20 = 5 + 10 + 10 = 25.0
        self.assertEqual(analytics['estimated_total_cost'], 25.0)
        self.client.delete(f"/api/datasets/{response.data['id']}/")

    def test_invalid_dataset_missing_required_columns(self):
        csv_content = "date,kilowatts\n2026-12-01,100\n"
        uploaded = SimpleUploadedFile(
            'bad_schema.csv',
            csv_content.encode('utf-8'),
            content_type='text/csv',
        )
        response = self.client.post('/api/datasets/upload/', {'file': uploaded}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(response.data['dataset']['validation_status'], 'invalid')
        self.client.delete(f"/api/datasets/{response.data['dataset']['id']}/")


class EnergyAssistantTests(APITestCase):
    """Tests for Intelligent Energy Assistant NVIDIA API endpoint."""

    def test_assistant_requires_message_and_handles_missing_api_key(self):
        res_empty = self.client.post('/api/assistant/chat/', {'message': ''}, format='json')
        self.assertEqual(res_empty.status_code, status.HTTP_400_BAD_REQUEST)

        # When NVIDIA_API_KEY is not configured, returns 503 with clear instructions (never fake AI)
        res = self.client.post('/api/assistant/chat/', {'message': 'What is electricity?'}, format='json')
        self.assertIn(res.status_code, (status.HTTP_200_OK, status.HTTP_503_SERVICE_UNAVAILABLE))

    def test_assistant_mocks_nvidia_api_with_dataset_context(self):
        from unittest.mock import patch
        csv_content = (
            "timestamp,power_kw,equipment,electricity_price\n"
            "2026-12-01 00:00:00,100.0,HVAC,0.10\n"
            "2026-12-01 01:00:00,200.0,Lighting,0.20\n"
        )
        uploaded = SimpleUploadedFile('ai_ctx.csv', csv_content.encode('utf-8'), content_type='text/csv')
        up = self.client.post('/api/datasets/upload/', {'file': uploaded}, format='multipart')
        ds_id = up.data['id']

        with patch('energy.views.query_nvidia_assistant') as mock_nvidia:
            mock_nvidia.return_value = {
                'reply': 'Total measured consumption is 300.00 kWh.',
                'model': 'meta/llama-3.1-8b-instruct',
                'dataset_used': 'ai_ctx.csv',
            }
            res = self.client.post(
                '/api/assistant/chat/',
                {'message': 'Analyse my energy consumption', 'dataset_id': ds_id},
                format='json',
            )
            self.assertEqual(res.status_code, status.HTTP_200_OK)
            self.assertEqual(res.data['dataset_used'], 'ai_ctx.csv')
            self.assertIn('300.00 kWh', res.data['reply'])

        self.client.delete(f'/api/datasets/{ds_id}/')


class AuthApiTests(APITestCase):
    """Tests for user registration, login, token verification, and logout."""

    def test_register_login_me_and_logout(self):
        reg = self.client.post(
            '/api/auth/register/',
            {'name': 'Lokesh', 'email': 'lokesh@voltara.ai', 'password': 'securepassword'},
            format='json',
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        token = reg.data['token']
        self.assertEqual(reg.data['user']['email'], 'lokesh@voltara.ai')

        # Fetch profile using token
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        me = self.client.get('/api/auth/me/')
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data['name'], 'Lokesh')

        # Logout revokes token
        out = self.client.post('/api/auth/logout/')
        self.assertEqual(out.status_code, status.HTTP_200_OK)
        me_after = self.client.get('/api/auth/me/')
        self.assertEqual(me_after.status_code, status.HTTP_401_UNAUTHORIZED)

        # Login again
        self.client.credentials()
        login = self.client.post(
            '/api/auth/login/',
            {'email': 'lokesh@voltara.ai', 'password': 'securepassword'},
            format='json',
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        self.assertIn('token', login.data)
