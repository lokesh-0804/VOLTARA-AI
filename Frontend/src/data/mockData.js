export const ENVIRONMENT_TYPES = [
  { value: 'factory', label: 'Industrial Factory' },
  { value: 'hospital', label: 'Hospital' },
  { value: 'government', label: 'Government Building' },
  { value: 'commercial', label: 'Commercial Building' },
  { value: 'smart_city', label: 'Smart City' },
];

export const INITIAL_ENVIRONMENTS = [
  {
    id: 1,
    name: 'Apex Precision Manufacturing',
    environment_type: 'factory',
    location: 'Industrial Zone A',
    peak_capacity_kw: 3200,
    is_active: true,
    current_load_kw: 2410,
  },
  {
    id: 2,
    name: 'Metro General Hospital',
    environment_type: 'hospital',
    location: 'Central Medical District',
    peak_capacity_kw: 2500,
    is_active: true,
    current_load_kw: 1890,
  },
  {
    id: 3,
    name: 'Civic Administration Tower',
    environment_type: 'government',
    location: 'Capitol Square',
    peak_capacity_kw: 1100,
    is_active: true,
    current_load_kw: 680,
  },
  {
    id: 4,
    name: 'Vertex Commercial Plaza',
    environment_type: 'commercial',
    location: 'Financial District',
    peak_capacity_kw: 1850,
    is_active: true,
    current_load_kw: 1290,
  },
  {
    id: 5,
    name: 'NorthGrid Smart Corridor',
    environment_type: 'smart_city',
    location: 'Sector 7 Urban Grid',
    peak_capacity_kw: 4500,
    is_active: true,
    current_load_kw: 3120,
  },
];

export const HOURLY_LOAD_DATA = [
  { time: '00:00', baseline: 520, optimized: 440, forecast: 445, tariff: 0.08 },
  { time: '03:00', baseline: 490, optimized: 410, forecast: 418, tariff: 0.08 },
  { time: '06:00', baseline: 680, optimized: 575, forecast: 582, tariff: 0.11 },
  { time: '09:00', baseline: 1120, optimized: 930, forecast: 942, tariff: 0.18 },
  { time: '12:00', baseline: 1380, optimized: 1110, forecast: 1105, tariff: 0.24 },
  { time: '15:00', baseline: 1450, optimized: 1140, forecast: 1152, tariff: 0.26 },
  { time: '18:00', baseline: 1320, optimized: 1030, forecast: 1020, tariff: 0.22 },
  { time: '21:00', baseline: 890, optimized: 735, forecast: 740, tariff: 0.13 },
];

export const MULTI_AGENT_PIPELINE = [
  {
    id: 'data_acq',
    name: '1. Data Acquisition Agent',
    role: 'Ingests & validates telemetry and tariff feeds',
    status: 'Active',
    latency: '42 ms',
    lastAction: 'Validated 2,400 time-series records across 5 environments.',
  },
  {
    id: 'monitoring',
    name: '2. Monitoring Agent',
    role: 'Detects peak spikes, idle waste, and anomalies',
    status: 'Active',
    latency: '68 ms',
    lastAction: 'Flagged 18% idle HVAC load in Civic Administration Tower.',
  },
  {
    id: 'prediction',
    name: '3. Prediction Agent',
    role: 'Runs Random Forest & XGBoost demand forecasts',
    status: 'Active',
    latency: '115 ms',
    lastAction: 'Forecasted 15:00 peak of 1,152 kW (MAE: 18.4 kW).',
  },
  {
    id: 'investigation',
    name: '4. Investigation Agent',
    role: 'Performs root-cause reasoning via NVIDIA API',
    status: 'Active',
    latency: '310 ms',
    lastAction: 'Attributed Commercial Plaza spike to Chiller-02 cycling.',
  },
  {
    id: 'optimization',
    name: '5. Optimization Agent',
    role: 'Solves tariff-aware schedules using OR-Tools',
    status: 'Active',
    latency: '140 ms',
    lastAction: 'Generated zero-violation schedule saving 19.4% peak load.',
  },
  {
    id: 'execution',
    name: '6. Execution Agent',
    role: 'Applies actions strictly inside virtual simulator',
    status: 'Active',
    latency: '25 ms',
    lastAction: 'Shifted non-critical EV chargers to off-peak window.',
  },
  {
    id: 'verification',
    name: '7. Verification Agent',
    role: 'Enforces deterministic hospital & safety constraints',
    status: 'Verified',
    latency: '19 ms',
    lastAction: 'Confirmed 0 critical equipment interruptions (100% safe).',
  },
];

export const SIMULATED_EQUIPMENT = [
  { id: 101, environment: 'Metro General Hospital', name: 'ICU Life Support Grid', category: 'Medical', rated_kw: 120, critical: true, status: 'on' },
  { id: 102, environment: 'Metro General Hospital', name: 'Surgical Wing HVAC', category: 'HVAC', rated_kw: 85, critical: true, status: 'on' },
  { id: 103, environment: 'Metro General Hospital', name: 'Admin Wing Lighting', category: 'Lighting', rated_kw: 24, critical: false, status: 'eco' },
  { id: 104, environment: 'Apex Precision Manufacturing', name: 'CNC Line B', category: 'Machinery', rated_kw: 340, critical: false, status: 'on' },
  { id: 105, environment: 'Apex Precision Manufacturing', name: 'Compressed Air Bank 2', category: 'Pneumatics', rated_kw: 110, critical: false, status: 'eco' },
  { id: 106, environment: 'NorthGrid Smart Corridor', name: 'Streetlight Zone 4', category: 'Public Grid', rated_kw: 95, critical: false, status: 'eco' },
];

export const MODEL_COMPARISON_DATA = [
  { model: 'Linear Regression (Baseline)', mae: 64.2, rmse: 89.5 },
  { model: 'Random Forest Regressor', mae: 24.8, rmse: 35.1 },
  { model: 'XGBoost Forecaster', mae: 18.4, rmse: 26.9 },
];

export const SAVINGS_BY_SECTOR = [
  { sector: 'Factory', baselineCost: 14200, optimizedCost: 11100, savingsPct: 21.8 },
  { sector: 'Hospital', baselineCost: 11800, optimizedCost: 10450, savingsPct: 11.4 },
  { sector: 'Government', baselineCost: 5400, optimizedCost: 4150, savingsPct: 23.1 },
  { sector: 'Commercial', baselineCost: 9600, optimizedCost: 7490, savingsPct: 22.0 },
  { sector: 'Smart City', baselineCost: 18500, optimizedCost: 14300, savingsPct: 22.7 },
];
