import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Zap,
  Gauge,
  IndianRupee,
  TrendingUp,
  BatteryCharging,
  Leaf,
  Bot,
  Sparkles,
  AlertTriangle,
  UploadCloud,
  ShieldCheck,
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import CircularPowerMeter from '../components/electric/CircularPowerMeter';
import EnergyFlowDiagram from '../components/electric/EnergyFlowDiagram';
import SmartMeterWidget from '../components/electric/SmartMeterWidget';
import PowerGridMonitor from '../components/electric/PowerGridMonitor';

function aggregateTimeframe(dailyData, timeframe) {
  if (!Array.isArray(dailyData) || dailyData.length === 0) return [];
  if (timeframe === 'daily') return dailyData;

  const grouped = {};
  dailyData.forEach((row, idx) => {
    const key =
      timeframe === 'weekly'
        ? `Week ${Math.floor(idx / 7) + 1}`
        : row.date.slice(0, 7);
    if (!grouped[key]) {
      grouped[key] = { date: key, energy_kwh: 0, peak_power_kw: 0, cost: 0 };
    }
    grouped[key].energy_kwh += Number(row.energy_kwh || 0);
    grouped[key].peak_power_kw = Math.max(grouped[key].peak_power_kw, Number(row.peak_power_kw || 0));
    grouped[key].cost += Number(row.cost || 0);
  });

  return Object.values(grouped).map((item) => ({
    ...item,
    energy_kwh: Number(item.energy_kwh.toFixed(2)),
    peak_power_kw: Number(item.peak_power_kw.toFixed(2)),
    cost: Number(item.cost.toFixed(2)),
  }));
}

export default function OverviewPage({
  environments,
  backendStatus,
  activeDataset,
  onNavigate,
}) {
  const [timeframe, setTimeframe] = useState('daily');
  const analytics = activeDataset?.analytics_summary;
  const hasDataset = Boolean(activeDataset && analytics);

  const chartData = useMemo(
    () => aggregateTimeframe(analytics?.daily_consumption, timeframe),
    [analytics, timeframe]
  );

  const totalKwh = hasDataset ? Number(analytics.total_energy_kwh || 0) : 0;
  const carbonEmissionsKg = hasDataset ? Number((totalKwh * 0.82).toFixed(1)) : 0;
  const topEquipment = analytics?.equipment_breakdown?.[0];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">VOLTARA AI — Electric Control Room</h1>
          <p className="page-subtitle">
            {hasDataset
              ? `Live calculated telemetry from "${activeDataset.original_filename}" (${activeDataset.row_count.toLocaleString()} records).`
              : `Monitoring ${environments.length} environments. Upload a CSV or XLSX dataset to activate live grid analytics.`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <StatusBadge
            variant={backendStatus === 'healthy' ? 'success' : 'warning'}
            icon={<ShieldCheck size={13} />}
            label={backendStatus === 'healthy' ? 'Django API Live' : 'Offline'}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onNavigate('upload')}
          >
            <UploadCloud size={14} /> {hasDataset ? 'Upload New Dataset' : 'Upload Dataset'}
          </button>
        </div>
      </div>

      {/* 6 Futuristic Energy Dashboard Cards with Animated Counters */}
      <div className="kpi-grid">
        <StatCard
          label="Total Electricity Consumption"
          numericTarget={hasDataset ? totalKwh : 0}
          decimals={2}
          suffix=" kWh"
          icon={<Zap size={18} />}
          delta={hasDataset ? 'Measured' : 'No Data'}
          deltaPositive={hasDataset}
          accentColor="#00D9FF"
          subtext={hasDataset ? `${activeDataset.row_count.toLocaleString()} intervals` : 'Upload CSV/XLSX'}
        />
        <StatCard
          label="Average / Current Power Usage"
          numericTarget={hasDataset ? analytics.facility_avg_power_kw : 0}
          decimals={2}
          suffix=" kW"
          icon={<Gauge size={18} />}
          delta={hasDataset ? `Peak: ${analytics.facility_peak_power_kw} kW` : 'Standby'}
          deltaPositive={false}
          accentColor="#FACC15"
          subtext={hasDataset ? `Min Row: ${analytics.min_power_kw} kW` : 'Measured facility load'}
        />
        <StatCard
          label="Electricity Cost (₹)"
          numericTarget={hasDataset && analytics.estimated_total_cost !== null ? analytics.estimated_total_cost : 0}
          decimals={2}
          prefix="₹"
          icon={<IndianRupee size={18} />}
          delta={hasDataset ? 'Tariff × kWh' : 'Awaiting Tariff'}
          deltaPositive={hasDataset}
          accentColor="#00D68F"
          subtext="Calculated from dataset tariff"
        />
        <StatCard
          label="Predicted Energy Consumption"
          value={hasDataset ? 'Training Req.' : 'Awaiting Data'}
          icon={<TrendingUp size={18} />}
          delta="No Fake Predictions"
          deltaPositive={false}
          accentColor="#00D9FF"
          subtext="Train ML models in Phase 4"
        />
        <StatCard
          label="Energy Saved (%)"
          value={hasDataset ? 'Pending Opt.' : '0%'}
          icon={<BatteryCharging size={18} />}
          delta="OR-Tools Ready"
          deltaPositive={hasDataset}
          accentColor="#00D68F"
          subtext="Run Optimization in Phase 6"
        />
        <StatCard
          label="Carbon Emissions (kg CO₂)"
          numericTarget={carbonEmissionsKg}
          decimals={1}
          suffix=" kg"
          icon={<Leaf size={18} />}
          delta={hasDataset ? '0.82 kg/kWh' : 'Idle'}
          deltaPositive={hasDataset}
          accentColor="#00D9FF"
          subtext="Estimated grid footprint"
        />
      </div>

      {/* Special Electricity Effects Row */}
      <div className="grid-3">
        <CircularPowerMeter
          avgPowerKw={analytics?.facility_avg_power_kw || 0}
          peakPowerKw={analytics?.facility_peak_power_kw || 0}
          hasDataset={hasDataset}
        />
        <EnergyFlowDiagram
          totalEnergyKwh={totalKwh}
          avgPowerKw={analytics?.facility_avg_power_kw || 0}
          hasDataset={hasDataset}
        />
        <SmartMeterWidget
          filename={activeDataset?.original_filename}
          totalKwh={totalKwh}
          minPowerKw={analytics?.min_power_kw || 0}
          peakPowerKw={analytics?.facility_peak_power_kw || 0}
          hasDataset={hasDataset}
        />
      </div>

      {/* Glowing Electric Consumption Chart + AI Optimization Control Center */}
      <div className="grid-2-1">
        <div className="card card-glow card-electric-border">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Zap size={16} color="#00f0ff" />
                Electric Consumption & Peak Demand
              </h2>
              <p className="card-subtitle">
                Cyan: Energy (kWh) • Neon Yellow: Peak Demand (kW)
              </p>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['daily', 'weekly', 'monthly'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  className={`btn btn-secondary btn-sm ${timeframe === tf ? 'active-filter' : ''}`}
                  onClick={() => setTimeframe(tf)}
                >
                  {tf.charAt(0).toUpperCase() + tf.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div style={{ width: '100%', height: 300 }}>
            {hasDataset ? (
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="cyanEnergyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} />
                  <YAxis yAxisId="left" stroke="#00D9FF" fontSize={11} unit=" kWh" />
                  <YAxis yAxisId="right" orientation="right" stroke="#FACC15" fontSize={11} unit=" kW" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101010',
                      border: '1px solid rgba(0, 217, 255, 0.45)',
                      borderRadius: '10px',
                      color: '#f8fafc',
                    }}
                  />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="energy_kwh"
                    name="Measured Energy (kWh)"
                    stroke="#00D9FF"
                    fill="url(#cyanEnergyGrad)"
                    strokeWidth={2.5}
                  />
                  <Area
                    yAxisId="right"
                    type="monotone"
                    dataKey="peak_power_kw"
                    name="Peak Demand (kW)"
                    stroke="#FACC15"
                    fill="rgba(250, 204, 21, 0.08)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                Upload a dataset to render live electric consumption charts.
              </div>
            )}
          </div>
        </div>

        {/* AI Optimization Control Center */}
        <div className="card card-glow">
          <div className="card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="ai-glow-icon">
                <Bot size={20} />
              </div>
              <div>
                <h2 className="card-title">AI Energy Control Center</h2>
                <p className="card-subtitle">Automated load diagnostics</p>
              </div>
            </div>
            <Sparkles size={16} color="#00f0ff" />
          </div>

          {hasDataset ? (
            <div className="log-list">
              {topEquipment && (
                <div className="log-item" style={{ flexDirection: 'column', gap: 8, borderColor: 'rgba(239, 68, 68, 0.5)', boxShadow: '0 0 14px rgba(239, 68, 68, 0.14)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#f97316', fontWeight: 600, fontSize: 13 }}>
                      <AlertTriangle size={14} color="#ef4444" /> High-Consumption Equipment
                    </span>
                    <StatusBadge variant="danger" label={`${topEquipment.share_pct}% Share`} />
                  </div>
                  <div style={{ fontSize: 12.5, color: '#cbd5e1' }}>
                    <strong>{topEquipment.equipment}</strong> consumed{' '}
                    <span className="mono">{topEquipment.total_kwh.toLocaleString()} kWh</span> (peak{' '}
                    <span className="mono">{topEquipment.max_kw} kW</span>).
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${topEquipment.share_pct}%`,
                        background: 'linear-gradient(90deg, #ef4444, #f97316)',
                        boxShadow: '0 0 10px rgba(239, 68, 68, 0.6)',
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="log-item" style={{ flexDirection: 'column', gap: 6, borderColor: 'rgba(16, 185, 129, 0.4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <strong style={{ fontSize: 12.5, color: '#10b981' }}>Estimated Cost Savings</strong>
                  <StatusBadge variant="success" label="Phase 6 Pending" />
                </div>
                <span style={{ fontSize: 12, color: '#cbd5e1' }}>
                  Train ML models (Phase 4) & run OR-Tools (Phase 6) to unlock verified ₹ savings.
                </span>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('analytics')}
              >
                Open Full Electric Analytics
              </button>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: '#94a3b8' }}>
              Upload an electricity dataset to identify high-consumption equipment and prepare AI optimization recommendations.
            </p>
          )}
        </div>
      </div>

      {/* Power Grid Topology for Equipment Monitoring */}
      <PowerGridMonitor
        equipmentList={analytics?.equipment_breakdown || []}
        hasDataset={hasDataset}
      />
    </div>
  );
}
