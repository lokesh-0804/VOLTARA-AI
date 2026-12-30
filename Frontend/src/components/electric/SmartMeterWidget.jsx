import React from 'react';
import { Gauge, BatteryCharging } from 'lucide-react';

export default function SmartMeterWidget({
  filename,
  totalKwh = 0,
  minPowerKw = 0,
  peakPowerKw = 0,
  hasDataset = false,
}) {
  // Ratio of headroom / non-peak capacity as an honest measured indicator
  const efficiencyHeadroom =
    hasDataset && peakPowerKw > 0
      ? Math.max(10, Math.min(95, Math.round((1 - minPowerKw / peakPowerKw) * 100)))
      : 0;

  return (
    <div className="card card-glow" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="card-header" style={{ marginBottom: 0 }}>
        <h2 className="card-title">
          <Gauge size={16} color="#00f0ff" />
          Smart Meter & Savings Battery
        </h2>
        <span className="badge badge-info">{hasDataset ? 'Synced' : 'Standby'}</span>
      </div>

      {/* Digital Smart Meter Readout */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 10,
          background: 'rgba(3, 7, 18, 0.9)',
          border: '1px solid rgba(0, 240, 255, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ fontSize: 10.5, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {hasDataset ? filename : 'SMART METER #01'}
          </div>
          <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: '#00f0ff' }}>
            {hasDataset ? `${totalKwh.toLocaleString()} kWh` : '0000.00 kWh'}
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 11.5, color: '#94a3b8' }}>
          <div>Min: <span className="mono">{minPowerKw} kW</span></div>
          <div>Peak: <span className="mono" style={{ color: '#facc15' }}>{peakPowerKw} kW</span></div>
        </div>
      </div>

      {/* Glowing Battery-style Optimization Potential Indicator */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, marginBottom: 6 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10b981', fontWeight: 600 }}>
            <BatteryCharging size={15} />
            Load Flexibility Reserve
          </span>
          <span className="mono" style={{ color: '#94a3b8' }}>
            {hasDataset ? `${efficiencyHeadroom}% range` : 'Awaiting Data'}
          </span>
        </div>
        <div className="progress-track" style={{ height: 12 }}>
          <div
            className="progress-fill"
            style={{
              width: `${hasDataset ? efficiencyHeadroom : 0}%`,
              background: 'linear-gradient(90deg, #10b981, #00f0ff)',
              boxShadow: '0 0 12px rgba(16, 185, 129, 0.65)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
