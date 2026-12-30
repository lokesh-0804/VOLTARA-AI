import React from 'react';
import { Zap } from 'lucide-react';

export default function CircularPowerMeter({
  avgPowerKw = 0,
  peakPowerKw = 0,
  hasDataset = false,
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const ratio = peakPowerKw > 0 ? Math.min(1, avgPowerKw / peakPowerKw) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="card card-glow card-electric-border" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card-header" style={{ width: '100%', marginBottom: 8 }}>
        <h2 className="card-title">
          <Zap size={16} color="#00f0ff" />
          Circular Power Meter
        </h2>
        <span className="badge badge-info">{hasDataset ? 'Measured' : 'Idle'}</span>
      </div>

      <div style={{ position: 'relative', width: 150, height: 150, margin: '6px 0 10px' }}>
        <svg width="150" height="150" viewBox="0 0 150 150">
          <defs>
            <linearGradient id="electricRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="rgba(37, 99, 235, 0.18)"
            strokeWidth="12"
          />
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="none"
            stroke="url(#electricRing)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={hasDataset ? dashOffset : circumference}
            transform="rotate(-90 75 75)"
            style={{
              filter: 'drop-shadow(0 0 8px rgba(0, 240, 255, 0.65))',
              transition: 'stroke-dashoffset 700ms ease',
            }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Zap
            size={16}
            color="#facc15"
            style={{
              marginBottom: 2,
              filter: 'drop-shadow(0 0 8px rgba(250, 204, 21, 0.85))',
              animation: hasDataset ? 'boltPulse 1.8s ease-in-out infinite' : 'none',
            }}
          />
          <span className="mono" style={{ fontSize: 20, fontWeight: 700, color: '#f8fafc' }}>
            {hasDataset ? `${avgPowerKw}` : '0.0'}
          </span>
          <span style={{ fontSize: 10.5, color: '#00f0ff', fontWeight: 600 }}>kW AVG</span>
        </div>
      </div>

      <div style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center' }}>
        {hasDataset ? (
          <>
            Load Factor: <strong className="mono" style={{ color: '#facc15' }}>{Math.round(ratio * 100)}%</strong> of{' '}
            <span className="mono">{peakPowerKw} kW</span> peak
          </>
        ) : (
          'Upload a dataset to activate meter'
        )}
      </div>
    </div>
  );
}
