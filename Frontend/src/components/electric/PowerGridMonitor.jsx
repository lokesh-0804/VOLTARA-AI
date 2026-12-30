import React from 'react';
import { Cpu, Zap } from 'lucide-react';

export default function PowerGridMonitor({ equipmentList = [], hasDataset = false }) {
  return (
    <div className="card card-glow">
      <div className="card-header">
        <div>
          <h2 className="card-title">
            <Cpu size={16} color="#00f0ff" />
            Power Grid Equipment Topology
          </h2>
          <p className="card-subtitle">
            Red/Orange: High Load • Yellow: Moderate • Green: Efficient
          </p>
        </div>
        <span className="badge badge-info">
          {hasDataset ? `${equipmentList.length} Grid Nodes` : 'Standby'}
        </span>
      </div>

      {hasDataset && equipmentList.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
          {equipmentList.map((eq) => {
            const isHigh = eq.share_pct >= 35;
            const isMedium = eq.share_pct >= 20 && eq.share_pct < 35;
            const nodeColor = isHigh ? '#ef4444' : isMedium ? '#facc15' : '#10b981';

            return (
              <div
                key={eq.equipment}
                className="log-item"
                style={{
                  flexDirection: 'column',
                  gap: 8,
                  borderColor: `${nodeColor}66`,
                  boxShadow: `0 0 14px ${nodeColor}22`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: 13 }}>
                    <Zap size={14} color={nodeColor} />
                    {eq.equipment}
                  </span>
                  <span className="mono" style={{ fontSize: 11.5, color: nodeColor, fontWeight: 700 }}>
                    {eq.share_pct}%
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 13, color: '#f8fafc' }}>
                  {eq.total_kwh.toLocaleString()} kWh
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${eq.share_pct}%`,
                      background: nodeColor,
                      boxShadow: `0 0 10px ${nodeColor}`,
                    }}
                  />
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>
                  Peak: <span className="mono">{eq.max_kw} kW</span> • Avg: <span className="mono">{eq.avg_kw} kW</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p style={{ color: '#94a3b8', fontSize: 13 }}>
          Upload a dataset containing an <code>equipment</code> column to inspect live power-grid nodes.
        </p>
      )}
    </div>
  );
}
