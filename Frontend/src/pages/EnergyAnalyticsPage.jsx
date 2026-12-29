import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BarChart3, Zap, UploadCloud, AlertTriangle, TrendingUp, IndianRupee } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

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

export default function EnergyAnalyticsPage({ activeDataset, onNavigate }) {
  const [timeframe, setTimeframe] = useState('daily');
  const analytics = activeDataset?.analytics_summary;

  const periodData = useMemo(
    () => aggregateTimeframe(analytics?.daily_consumption, timeframe),
    [analytics, timeframe]
  );

  if (!activeDataset || !analytics) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Energy Analytics & EDA</h1>
            <p className="page-subtitle">
              Upload a CSV or XLSX dataset to generate real energy consumption (kWh), electricity cost, and equipment breakdowns.
            </p>
          </div>
        </div>
        <div className="card card-glow" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <BarChart3 size={40} color="#00f0ff" style={{ marginBottom: 12 }} />
          <h2 style={{ fontSize: 17, marginBottom: 6 }}>No Uploaded Dataset Selected</h2>
          <p style={{ color: '#94a3b8', marginBottom: 18 }}>
            VOLTARA AI does not fabricate analytics. Upload a real telemetry file to compute Pandas/NumPy statistics.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('upload')}
          >
            <UploadCloud size={16} /> Go to Dataset Upload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Electric Energy Analytics & EDA</h1>
          <p className="page-subtitle">
            Measured & calculated values from <strong className="mono">{activeDataset.original_filename}</strong> ({activeDataset.row_count.toLocaleString()} records).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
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
          <StatusBadge variant="info" label="Measured" />
        </div>
      </div>

      <div className="kpi-grid">
        <StatCard
          label="Total Energy (kWh)"
          value={`${analytics.total_energy_kwh.toLocaleString()} kWh`}
          icon={<Zap size={18} />}
          subtext="power_kw × time interval"
        />
        <StatCard
          label="Avg / Min Power (kW)"
          value={`${analytics.avg_power_kw.toLocaleString()} kW`}
          icon={<TrendingUp size={18} />}
          subtext={`Min: ${analytics.min_power_kw} kW | Facility Avg: ${analytics.facility_avg_power_kw} kW`}
        />
        <StatCard
          label="Peak Demand (kW)"
          value={`${analytics.facility_peak_power_kw.toLocaleString()} kW`}
          icon={<AlertTriangle size={18} />}
          subtext={`Max Single Row: ${analytics.max_power_kw} kW`}
        />
        <StatCard
          label="Total Electricity Cost (₹)"
          value={
            analytics.estimated_total_cost !== null
              ? `₹${analytics.estimated_total_cost.toLocaleString()}`
              : 'N/A'
          }
          icon={<IndianRupee size={18} />}
          subtext="Energy (kWh) × Tariff"
        />
      </div>

      {/* 1. Energy Consumption & 2. Electricity Cost */}
      <div className="grid-2">
        <div className="card card-glow">
          <div className="card-header">
            <h2 className="card-title">
              <Zap size={16} color="#00f0ff" />
              {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Energy Consumption (kWh)
            </h2>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={periodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} />
                <YAxis stroke="#00D9FF" fontSize={11} unit=" kWh" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101010',
                    border: '1px solid rgba(0, 217, 255, 0.45)',
                    borderRadius: '10px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="energy_kwh"
                  name="Energy (kWh)"
                  stroke="#00D9FF"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#00D9FF' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card card-glow">
          <div className="card-header">
            <h2 className="card-title">
              <IndianRupee size={16} color="#10b981" />
              {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} Electricity Cost (₹)
            </h2>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            {analytics.estimated_total_cost !== null ? (
              <ResponsiveContainer>
                <AreaChart data={periodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} />
                <YAxis stroke="#00D68F" fontSize={11} unit=" ₹" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101010',
                    border: '1px solid rgba(0, 214, 143, 0.45)',
                    borderRadius: '10px',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="cost"
                  name="Electricity Cost (₹)"
                  stroke="#00D68F"
                  fill="rgba(0, 214, 143, 0.16)"
                  strokeWidth={2.5}
                />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: '#94a3b8', fontSize: 13 }}>
                No electricity tariff column was found in this dataset.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 3. Hourly Energy Consumption & 4. Peak Demand */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <BarChart3 size={16} color="#2563eb" />
              Hourly Energy Consumption (kWh)
            </h2>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={analytics.hourly_profile}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                <XAxis dataKey="hour" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} unit=" kWh" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101010',
                    border: '1px solid rgba(0, 217, 255, 0.45)',
                    borderRadius: '10px',
                  }}
                />
                <Legend />
                <Bar dataKey="total_kwh" name="Total Energy (kWh)" fill="#00D9FF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <AlertTriangle size={16} color="#facc15" />
              Peak Demand Profile (kW by Hour)
            </h2>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={analytics.hourly_profile}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                <XAxis dataKey="hour" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} unit=" kW" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#101010',
                    border: '1px solid rgba(250, 204, 21, 0.45)',
                    borderRadius: '10px',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="facility_peak_kw" name="Peak Demand (kW)" stroke="#FACC15" strokeWidth={2.5} />
                <Line type="monotone" dataKey="facility_avg_kw" name="Reduced / Avg Load (kW)" stroke="#00D68F" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 5. Equipment-wise Energy Consumption & Top Peak Periods */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Equipment-Wise Energy Consumption (kWh)</h2>
          </div>
          {analytics.equipment_breakdown?.length > 0 ? (
            <>
              <div style={{ width: '100%', height: 240, marginBottom: 14 }}>
                <ResponsiveContainer>
                  <BarChart data={analytics.equipment_breakdown} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" />
                  <XAxis type="number" stroke="#9ca3af" fontSize={11} unit=" kWh" />
                  <YAxis type="category" dataKey="equipment" stroke="#9ca3af" fontSize={11} width={120} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101010',
                      border: '1px solid rgba(0, 217, 255, 0.45)',
                      borderRadius: '10px',
                    }}
                  />
                  <Bar dataKey="total_kwh" name="Total Energy (kWh)" fill="#00D9FF" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Equipment</th>
                      <th>Total (kWh)</th>
                      <th>Avg (kW)</th>
                      <th>Peak (kW)</th>
                      <th>Cost (₹)</th>
                      <th>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.equipment_breakdown.map((eq) => (
                      <tr key={eq.equipment}>
                        <td><strong>{eq.equipment}</strong></td>
                        <td className="mono">{eq.total_kwh.toLocaleString()}</td>
                        <td className="mono">{eq.avg_kw}</td>
                        <td className="mono">{eq.max_kw}</td>
                        <td className="mono">
                          {eq.total_cost !== null ? `₹${eq.total_cost.toLocaleString()}` : '—'}
                        </td>
                        <td><StatusBadge variant="info" label={`${eq.share_pct}%`} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>
              No <code>equipment</code> column was present in this dataset.
            </p>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Top 5 Peak Consumption Periods</h2>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Facility Demand (kW)</th>
                  <th>Energy (kWh)</th>
                  <th>Cost (₹)</th>
                </tr>
              </thead>
              <tbody>
                {analytics.peak_periods.map((p, idx) => (
                  <tr key={idx}>
                    <td className="mono">{p.timestamp}</td>
                    <td className="mono" style={{ color: '#facc15' }}><strong>{p.power_kw.toLocaleString()} kW</strong></td>
                    <td className="mono">{p.energy_kwh.toLocaleString()} kWh</td>
                    <td className="mono">{p.cost !== null ? `₹${p.cost.toLocaleString()}` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
