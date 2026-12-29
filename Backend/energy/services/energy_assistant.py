import json
import urllib.request
import urllib.error
from django.conf import settings


NVIDIA_CHAT_URL = 'https://integrate.api.nvidia.com/v1/chat/completions'
NVIDIA_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b'


def build_dataset_context(dataset) -> dict:
    """Extract real measured metrics from a DatasetUpload instance for NVIDIA AI context."""
    if not dataset or not dataset.analytics_summary:
        return {'has_dataset': False}

    analytics = dataset.analytics_summary
    ml_prep = dataset.ml_preparation or {}
    total_kwh = float(analytics.get('total_energy_kwh') or 0.0)
    carbon_kg = round(total_kwh * 0.82, 1)

    return {
        'has_dataset': True,
        'id': dataset.id,
        'filename': dataset.original_filename,
        'row_count': dataset.row_count,
        'validation_status': dataset.validation_status,
        'total_energy_kwh': total_kwh,
        'avg_power_kw': analytics.get('avg_power_kw', 0.0),
        'facility_avg_power_kw': analytics.get('facility_avg_power_kw', 0.0),
        'facility_peak_power_kw': analytics.get('facility_peak_power_kw', 0.0),
        'max_power_kw': analytics.get('max_power_kw', 0.0),
        'min_power_kw': analytics.get('min_power_kw', 0.0),
        'estimated_total_cost': analytics.get('estimated_total_cost'),
        'carbon_emissions_kg': carbon_kg,
        'peak_periods': analytics.get('peak_periods', [])[:5],
        'equipment_breakdown': analytics.get('equipment_breakdown', []),
        'daily_consumption_days': len(analytics.get('daily_consumption', [])),
        'recent_daily_consumption': analytics.get('daily_consumption', [])[-7:],
        'hourly_profile': analytics.get('hourly_profile', []),
        'model_status': ml_prep.get('model_status', 'training_required'),
        'models_trained': bool(ml_prep.get('models_trained', False)),
    }


def query_nvidia_assistant(message: str, dataset=None, history: list | None = None) -> dict:
    """
    Forward user message, conversation history, and active dataset metrics
    to the NVIDIA AI Inference API. Raises RuntimeError on missing key or API failure.
    """
    api_key = getattr(settings, 'NVIDIA_API_KEY', '') or ''
    if not api_key or api_key == 'your_nvidia_api_key_here':
        raise RuntimeError(
            'NVIDIA_API_KEY is not configured in Backend/.env or environment variables. '
            'Add your NVIDIA API key to Backend/.env and retry.'
        )

    ctx = build_dataset_context(dataset)

    system_prompt = (
        "You are the Intelligent Energy Assistant inside the VOLTARA AI platform. "
        "You can answer ALL kinds of questions — general knowledge, electricity & physics, "
        "renewable energy, software/AI, AND deep analysis or predictions on the user's uploaded energy datasets. "
        "RULES:\n"
        "1. When answering about the user's uploaded dataset, use the exact measured numbers from ACTIVE DATASET CONTEXT below.\n"
        "2. When the user asks for energy predictions or forecasts, use the actual hourly_profile, recent_daily_consumption, "
        "facility_avg_power_kw, and facility_peak_power_kw in the context to compute clear, transparent trend-based projections "
        "(e.g. next-day/next-week kWh and cost estimates) and note that they are statistical projections from the uploaded data.\n"
        "3. Never invent fake dataset filenames or contradict the measured totals.\n"
        "4. Be helpful, clear, and concise.\n\n"
        f"ACTIVE DATASET CONTEXT:\n{json.dumps(ctx, indent=2)}"
    )

    messages = [{'role': 'system', 'content': system_prompt}]
    for item in (history or [])[-8:]:
        role = item.get('role')
        content = item.get('content')
        if role in ('user', 'assistant') and content:
            messages.append({'role': role, 'content': str(content)[:1500]})
    messages.append({'role': 'user', 'content': message})

    payload = json.dumps({
        'model': NVIDIA_MODEL,
        'messages': messages,
        'temperature': 0.35,
        'max_tokens': 1200,
        'chat_template_kwargs': {'enable_thinking': False},
    }).encode('utf-8')

    req = urllib.request.Request(
        NVIDIA_CHAT_URL,
        data=payload,
        headers={
            'Authorization': f'Bearer {api_key}',
            'Content-Type': 'application/json',
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            msg = data['choices'][0]['message']
            reply = (msg.get('content') or msg.get('reasoning_content') or '').strip()
            return {
                'reply': reply,
                'model': NVIDIA_MODEL,
                'dataset_used': ctx.get('filename'),
            }
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='ignore')[:200]
        raise RuntimeError(f'NVIDIA API returned HTTP {exc.code}: {detail}') from exc
    except (urllib.error.URLError, TimeoutError) as exc:
        raise RuntimeError(f'NVIDIA API connection/timeout error: {exc}') from exc
    except (KeyError, IndexError, ValueError) as exc:
        raise RuntimeError(f'Unexpected response format from NVIDIA API: {exc}') from exc
