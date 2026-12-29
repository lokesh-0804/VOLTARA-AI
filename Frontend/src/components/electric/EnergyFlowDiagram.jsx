import React from 'react';
import { SunMedium, Cpu, Building2 } from 'lucide-react';

export default function EnergyFlowDiagram({ totalEnergyKwh = 0, avgPowerKw = 0, hasDataset = false }) {
  return (
    <div className="card card-glow">
      <div className="card-header">
        <div>
          <h2 className="card-title">Live Grid & Energy Flow Architecture</h2>
          <p className="card-subtitle">
            Power Generation → Smart Grid Distribution → Facility Consumption
          </p>
        </div>
        <span className={`badge ${hasDataset ? 'badge-success' : 'badge-neutral'}`}>
          {hasDataset ? `${totalEnergyKwh.toLocaleString()} kWh Measured` : 'Awaiting Telemetry'}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr auto 1fr', alignItems: 'center', gap: 10, padding: '12px 4px' }}>
        {/* Node 1: Generation */}
        <div className="log-item" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderColor: 'rgba(16, 185, 129, 0.35)' }}>
          <SunMedium size={24} color="#10b981" />
          <strong style={{ fontSize: 13 }}>Power Generation</strong>
          <span style={{ fontSize: 11.5, color: '#94a3b8' }}>Utility + Solar Feed</span>
        </div>

        {/* Flow Line 1 */}
        <svg width="64" height="24" viewBox="0 0 64 24" aria-hidden="true">
          <line x1="2" y1="12" x2="62" y2="12" stroke="rgba(0, 240, 255, 0.25)" strokeWidth="3" />
          <line x1="2" y1="12" x2="62" y2="12" stroke="#00f0ff" strokeWidth="3" className="energy-flow-dash" />
        </svg>

        {/* Node 2: Distribution */}
        <div className="log-item" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderColor: 'rgba(0, 240, 255, 0.4)' }}>
          <Cpu size={24} color="#00f0ff" />
          <strong style={{ fontSize: 13 }}>Smart Distribution</strong>
          <span className="mono" style={{ fontSize: 11.5, color: '#00f0ff' }}>
            {hasDataset ? `${avgPowerKw} kW Avg` : '0.0 kW'}
          </span>
        </div>

        {/* Flow Line 2 */}
        <svg width="64" height="24" viewBox="0 0 64 24" aria-hidden="true">
          <line x1="2" y1="12" x2="62" y2="12" stroke="rgba(250, 204, 21, 0.25)" strokeWidth="3" />
          <line x1="2" y1="12" x2="62" y2="12" stroke="#facc15" strokeWidth="3" className="energy-flow-dash" />
        </svg>

        {/* Node 3: Consumption */}
        <div className="log-item" style={{ flexDirection: 'column', alignItems: 'center', textAlign: 'center', borderColor: 'rgba(250, 204, 21, 0.35)' }}>
          <Building2 size={24} color="#facc15" />
          <strong style={{ fontSize: 13 }}>Facility Loads</strong>
          <span className="mono" style={{ fontSize: 11.5, color: '#facc15' }}>
            {hasDataset ? `${totalEnergyKwh.toLocaleString()} kWh` : 'No Data'}
          </span>
        </div>
      </div>
    </div>
  );
}
