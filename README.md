# VOLTARA AI — Autonomous Multi-Agent Energy Optimization System

**Author:** LOKESHWAR SM  
**Intern ID:** A3199  

**VOLTARA AI** is an intelligent, full-stack energy monitoring, analytics, and optimization platform designed to reduce electricity waste, shave peak demand, and lower utility costs across:

- **Industrial Factories**
- **Hospitals** *(with strict deterministic protection for critical life-support equipment)*
- **Government Buildings**
- **Commercial Buildings**
- **Smart Cities**

---

## Project Idea & Purpose

Modern facilities lose a significant share of electricity expenditure to unmonitored peak-demand tariffs, idle after-hours equipment, and lack of real-time visibility. **VOLTARA AI** bridges raw smart-meter telemetry and autonomous decision-making:

1. **Accurate Measurement First:** Instead of summing raw kilowatt (`kW`) readings, VOLTARA AI computes actual energy consumption in kilowatt-hours (`kWh = power_kw × interval_hours`) using each dataset's real time intervals and tariff rates.
2. **Transparent Analytics & AI Reasoning:** Every metric, daily/hourly curve, and equipment breakdown is calculated directly from uploaded CSV/XLSX datasets in Python (`Pandas` + `NumPy`). No fabricated readings or fake predictions are displayed.
3. **Safety-First Autonomy:** Critical equipment (such as hospital ICU life support and surgical HVAC) is deterministically locked in Python so it can never be switched off, and all autonomous control actions execute strictly inside a virtual simulator.
4. **Conversational Energy Intelligence:** A floating **Energy Assistant** powered by the **NVIDIA AI Inference API** connects directly to the active uploaded dataset to answer both general electricity questions and dataset-specific consumption, cost, and projection queries.

---

## Implemented Features

### Public Website & Control-Room UI
- **Landing Page:** Hero section (*"Intelligent Energy. Optimized Future."*), About, Features, Technology Stack, Contact form, and direct **Get Started** entry into the dashboard.
- **Pure-Black Industrial Theme:** `#050505` background, `#101010` cards, `#171717` panels, brushed silver, warm amber gold (`#F59E0B`), and emerald green (`#10B981`) accents with subtle electric background effects.
- **Collapsible Sidebar & Multi-Account Switcher:** Clean dark navigation with email/name account switching and `localStorage` persistence.

### Dataset Upload, Validation & Energy Analytics
- **CSV & XLSX Upload:** Drag-and-drop upload connected to Django REST Framework (`/api/datasets/upload/`).
- **Schema & Quality Validation:** Checks `timestamp` and `power_kw` (required) plus `electricity_price` / `electricity_price_per_kwh`, `equipment`, `occupancy`, and `temperature` / `temperature_c` (optional), reporting missing values, duplicates, invalid numbers, and type issues without silently discarding data.
- **Preprocessing & Feature Extraction:** Sorts chronologically, handles missing values transparently, computes `interval_hours`, `energy_kwh`, and interval `cost`, and extracts `hour`, `day`, `month`, `day_of_week`, and `is_weekend`.
- **Interactive Dashboards:**
  - KPI cards (Total `kWh`, Average/Peak `kW`, Cost `₹`, Carbon Emissions `kg CO₂`, ML & Optimization status)
  - Circular Power Meter, Live Energy Flow Diagram, Smart Meter, and Power Grid Equipment Topology
  - Daily, Weekly, and Monthly filters, Hourly Peak Profile, Equipment Breakdown, and Original Dataset Preview Table

### Floating Energy Assistant (NVIDIA AI)
- Compact, frosted glassmorphic floating chatbot anchored at the bottom-right.
- Powered by `POST /api/assistant/chat/` using the `NVIDIA_API_KEY` stored securely in `Backend/.env`.
- Supports **Energy Analysis** and **Energy Guide** quick actions, conversation memory, voice input (`SpeechRecognition`), voice output (`speechSynthesis`), and copyable responses.

---

## Technology Stack

- **Frontend:** React, Vite, Recharts, Axios, Lucide React, CSS
- **Backend:** Python 3.11, Django, Django REST Framework, django-cors-headers
- **Data Processing:** Pandas, NumPy, OpenPyXL
- **AI Inference:** NVIDIA NIM API (`nvidia/nemotron-3.5-lightning-30b-a3b`)
- **Database:** SQLite (`Backend/db.sqlite3`, upgradeable to PostgreSQL)
- **Optimization & ML Roadmap:** Scikit-learn, XGBoost, LangGraph, Google OR-Tools

---

## Project Structure

```text
VOLTARA AI/
├── Backend/
│   ├── energy/
│   │   ├── migrations/
│   │   ├── services/
│   │   │   ├── dataset_pipeline.py   # Pandas/NumPy validation, kWh math & analytics
│   │   │   └── energy_assistant.py   # NVIDIA AI API + dataset context builder
│   │   ├── models.py                 # Environment, Equipment, EnergyReading, DatasetUpload
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   ├── views.py
│   │   └── tests.py
│   ├── voltara_core/
│   │   ├── settings.py
│   │   └── urls.py
│   ├── .env.example
│   ├── manage.py
│   └── requirements.txt
├── Frontend/
│   ├── public/
│   │   ├── voltara-logo.png
│   │   ├── energy-assistant-float.png
│   │   └── energy-assistant-portrait.png
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── datasets/
│   ├── company_electricity_usage.csv
│   └── sample_voltara_energy.csv
└── README.md
```

---

## Local Setup & Running

### 1. Backend (Django)
```powershell
# Create Backend/.env from the example and add your NVIDIA API key
copy Backend\.env.example Backend\.env

# Run database migrations
.\venv\Scripts\python.exe Backend\manage.py migrate

# Run unit tests
.\venv\Scripts\python.exe Backend\manage.py test energy

# Start the Django server (http://127.0.0.1:8000)
.\venv\Scripts\python.exe Backend\manage.py runserver
```

### 2. Frontend (React + Vite)
```powershell
cd Frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Development Roadmap Status

- **Completed:** Phase 1 (Django Backend Setup), Phase 2 & 3 (Dataset Upload, Validation, Preprocessing & Energy Analytics), Production Website & Landing Page, NVIDIA AI Floating Energy Assistant.
- **Upcoming:** Phase 4 (ML Demand Forecasting & Anomaly Detection training), Phase 5 (7-Agent LangGraph pipeline), Phase 6 (OR-Tools optimization & virtual simulator execution), Phase 8 (End-to-end benchmarking).
