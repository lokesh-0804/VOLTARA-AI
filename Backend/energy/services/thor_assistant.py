import json
import urllib.request
import urllib.error
from django.conf import settings


NVIDIA_CHAT_URL = 'https://integrate.api.nvidia.com/v1/chat/completions'
NVIDIA_MODEL = 'meta/llama-3.1-8b-instruct'


def _build_dataset_context(dataset) -> dict:
    """Extract real measured metrics from a DatasetUpload instance."""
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
        'peak_periods': analytics.get('peak_periods', [])[:3],
        'equipment_breakdown': analytics.get('equipment_breakdown', []),
        'model_status': ml_prep.get('model_status', 'training_required'),
        'models_trained': bool(ml_prep.get('models_trained', False)),
    }


def _call_nvidia_api(message: str, ctx: dict, history: list) -> str | None:
    """Call NVIDIA NIM API using backend-only API key. Returns None if unconfigured or failed."""
    api_key = getattr(settings, 'NVIDIA_API_KEY', '') or ''
    if not api_key or api_key == 'your_nvidia_api_key_here':
        return None

    system_prompt = (
        "You are THOR AI, an Intelligent Energy Assistant inside the VOLTARA AI platform. "
        "Explain electricity concepts clearly and help users analyze their uploaded dataset. "
        "STRICT RULES: Only cite numbers present in the DATASET CONTEXT below. "
        "Never invent or fabricate electricity readings or ML predictions. "
        "If models_trained is False, clearly state that ML forecasting and optimization models "
        "have not been trained yet (Training Required).\n\n"
        f"DATASET CONTEXT:\n{json.dumps(ctx, indent=2)}"
    )

    messages = [{'role': 'system', 'content': system_prompt}]
    for item in (history or [])[-6:]:
        role = item.get('role')
        content = item.get('content')
        if role in ('user', 'assistant') and content:
            messages.append({'role': role, 'content': str(content)[:1000]})
    messages.append({'role': 'user', 'content': message})

    payload = json.dumps({
        'model': NVIDIA_MODEL,
        'messages': messages,
        'temperature': 0.3,
        'max_tokens': 500,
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
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            return data['choices'][0]['message']['content'].strip()
    except (urllib.error.URLError, KeyError, IndexError, TimeoutError, ValueError):
        return None


def _grounded_energy_response(message: str, ctx: dict) -> str:
    """
    Deterministic, dataset-grounded assistant when NVIDIA_API_KEY is not configured.
    Uses only actual uploaded dataset values and never fabricates predictions.
    """
    q = message.lower().strip()
    has_data = ctx.get('has_dataset', False)

    # 1. Dashboard & kW vs kWh explanation
    if any(k in q for k in ['explain my dashboard', 'kpi', 'kw and kwh', 'kw vs kwh', 'difference between kw', 'what is electricity consumption']):
        base = (
            "Here is how the **VOLTARA AI Dashboard** works:\n\n"
            "• **kW (Power)** is the instantaneous rate of electricity demand at a moment in time.\n"
            "• **kWh (Energy)** is total electricity consumed over time (`Power kW × Time Interval`).\n"
            "• **KPI Cards:** Show your measured Total Energy (kWh), Facility Average & Peak Power (kW), "
            "Tariff-based Cost (₹), Carbon Footprint (`kWh × 0.82 kg CO₂`), and ML/Optimization status.\n"
        )
        if has_data:
            base += (
                f"\nIn your active dataset (**{ctx['filename']}**), average facility load is "
                f"**{ctx['facility_avg_power_kw']} kW**, peak demand reached **{ctx['facility_peak_power_kw']} kW**, "
                f"and total measured energy is **{ctx['total_energy_kwh']:,.2f} kWh**."
            )
        return base

    # 2. AI Predictions
    if any(k in q for k in ['predict', 'forecast', 'future']):
        if not has_data:
            return (
                "⚡ **AI Predictions Status:** No dataset is uploaded yet.\n\n"
                "Once you upload a CSV/XLSX dataset, VOLTARA AI prepares chronological 80/20 splits for "
                "**Linear Regression**, **Random Forest**, **XGBoost**, and **Isolation Forest**. "
                "Predictions are only shown after models are trained—never fabricated."
            )
        return (
            f"🔮 **AI Prediction Status for `{ctx['filename']}`:**\n\n"
            f"• **Current Model Status:** `Training Required` (models have not been trained yet, so no fake predictions are displayed).\n"
            f"• **How it works:** VOLTARA AI uses a chronological 80/20 split of your **{ctx['row_count']:,} records** "
            "with extracted time features (`hour`, `day`, `month`, `is_weekend`) plus occupancy, temperature, and tariff.\n"
            "• **Next Step:** Proceed to Phase 4 model training to generate actual MAE/RMSE-validated forecasts."
        )

    # 3. Carbon emissions
    if any(k in q for k in ['carbon', 'co2', 'emission', 'green']):
        if not has_data:
            return (
                "🌱 **Carbon Emissions:** Calculated from measured consumption (`Total kWh × 0.82 kg CO₂/kWh`). "
                "Upload a dataset to see your facility's exact footprint and reduction opportunities."
            )
        top_eq = ctx['equipment_breakdown'][0] if ctx['equipment_breakdown'] else None
        eq_tip = (
            f"Targeting **{top_eq['equipment']}** ({top_eq['share_pct']}% of total kWh) will deliver the largest CO₂ drop."
            if top_eq else ""
        )
        return (
            f"🌱 **Carbon Footprint Analysis (`{ctx['filename']}`):**\n\n"
            f"• **Measured Total Energy:** `{ctx['total_energy_kwh']:,.2f} kWh`\n"
            f"• **Estimated Carbon Emissions:** **`{ctx['carbon_emissions_kg']:,.1f} kg CO₂`** (at `0.82 kg CO₂/kWh`)\n\n"
            f"**How to reduce emissions:** Shift flexible loads away from peak hours and optimize HVAC/standby schedules. {eq_tip}"
        )

    # 4. Highest-consuming equipment / Energy wastage
    if any(k in q for k in ['equipment', 'wastage', 'waste', 'highest']):
        if not has_data:
            return (
                "🔍 Upload a CSV or XLSX dataset with an `equipment` column so I can pinpoint which machines "
                "are driving your highest electricity consumption and idle waste."
            )
        eq_list = ctx['equipment_breakdown']
        if not eq_list:
            return (
                f"🔍 Your active dataset (**{ctx['filename']}**) does not include an `equipment` column, "
                f"but peak facility demand reached **{ctx['facility_peak_power_kw']} kW** (vs. minimum **{ctx['min_power_kw']} kW**)."
            )
        lines = [
            f"🏭 **Equipment Consumption Ranking (`{ctx['filename']}`):**\n"
        ]
        for idx, eq in enumerate(eq_list, start=1):
            cost_str = f" | Cost: ₹{eq['total_cost']:,.2f}" if eq.get('total_cost') is not None else ""
            lines.append(
                f"{idx}. **{eq['equipment']}** — `{eq['total_kwh']:,.2f} kWh` (**{eq['share_pct']}%** share, Peak: `{eq['max_kw']} kW`{cost_str})"
            )
        top = eq_list[0]
        lines.append(
            f"\n⚡ **Priority Target:** Optimize **{top['equipment']}** first—it accounts for **{top['share_pct']}%** of total energy usage."
        )
        return "\n".join(lines)

    # 5. Cost & Optimization
    if any(k in q for k in ['cost', 'save', 'money', 'reduce', 'optimi', 'peak']):
        if not has_data:
            return (
                "💰 Upload your electricity dataset with a tariff column (`electricity_price` or `electricity_price_per_kwh`) "
                "and I will calculate your exact electricity cost and peak-shaving targets."
            )
        cost_line = (
            f"₹{ctx['estimated_total_cost']:,.2f}"
            if ctx['estimated_total_cost'] is not None
            else "N/A (no tariff column)"
        )
        top_peak = ctx['peak_periods'][0] if ctx['peak_periods'] else None
        peak_info = (
            f"Peak demand hit **{top_peak['power_kw']} kW** at `{top_peak['timestamp']}`."
            if top_peak else ""
        )
        top_eq = ctx['equipment_breakdown'][0] if ctx['equipment_breakdown'] else None
        eq_info = (
            f"Focus first on **{top_eq['equipment']}** (`{top_eq['share_pct']}%` share)."
            if top_eq else ""
        )
        return (
            f"💰 **Cost & Optimization Insights (`{ctx['filename']}`):**\n\n"
            f"• **Calculated Total Cost:** **`{cost_line}`**\n"
            f"• **Facility Peak Demand:** `{ctx['facility_peak_power_kw']} kW` ({peak_info})\n\n"
            "**Practical Steps to Save:**\n"
            f"1. Shift non-critical loads out of high-tariff peak windows. {eq_info}\n"
            "2. Curb after-hours standby power (your minimum row load is `"
            f"{ctx['min_power_kw']} kW`).\n"
            "3. Run **OR-Tools Optimization (Phase 6)** after ML training to compute exact ₹ savings with zero safety violations."
        )

    # 6. General energy analysis / default
    if not has_data:
        return (
            "⚡ **THOR AI Ready!** No dataset is currently loaded.\n\n"
            "Upload a CSV or XLSX file in **Dataset Upload** (for example, `datasets/company_electricity_usage.csv`), "
            "and I will analyze your exact kWh consumption, peak demand, equipment breakdown, and cost."
        )

    top_eq = ctx['equipment_breakdown'][0] if ctx['equipment_breakdown'] else None
    top_str = (
        f"• **Top Consumer:** **{top_eq['equipment']}** (`{top_eq['total_kwh']:,.2f} kWh`, `{top_eq['share_pct']}%`)\n"
        if top_eq else ""
    )
    cost_str = (
        f"₹{ctx['estimated_total_cost']:,.2f}"
        if ctx['estimated_total_cost'] is not None
        else "N/A"
    )
    return (
        f"⚡ **Energy Analysis Summary for `{ctx['filename']}` ({ctx['row_count']:,} records):**\n\n"
        f"• **Total Measured Energy:** `{ctx['total_energy_kwh']:,.2f} kWh`\n"
        f"• **Average / Peak Facility Power:** `{ctx['facility_avg_power_kw']} kW` avg / `{ctx['facility_peak_power_kw']} kW` peak\n"
        f"• **Calculated Cost:** `{cost_str}`\n"
        f"• **Carbon Footprint:** `{ctx['carbon_emissions_kg']:,.1f} kg CO₂`\n"
        f"{top_str}"
        f"• **ML Prediction Status:** `Training Required` (no fabricated forecasts)\n\n"
        "Ask me about **peak demand**, **equipment wastage**, **cost reduction**, or **kW vs kWh**!"
    )


def generate_thor_reply(message: str, dataset=None, history: list | None = None) -> dict:
    """Generate a dataset-aware THOR AI response using NVIDIA API or grounded fallback."""
    ctx = _build_dataset_context(dataset)
    ai_reply = _call_nvidia_api(message, ctx, history or [])
    if ai_reply:
        return {
            'reply': ai_reply,
            'source': 'nvidia_api',
            'dataset_used': ctx.get('filename'),
        }

    return {
        'reply': _grounded_energy_response(message, ctx),
        'source': 'dataset_engine',
        'dataset_used': ctx.get('filename'),
    }
