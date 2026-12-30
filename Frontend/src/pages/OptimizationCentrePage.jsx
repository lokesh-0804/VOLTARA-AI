import React, { useState } from 'react';
import { Sliders, ShieldAlert, Play } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function OptimizationCentrePage() {
  const [peakCap, setPeakCap] = useState(1150);
  const [tariffWeight, setTariffWeight] = useState(0.75);
  const [scheduleRun, setScheduleRun] = useState(false);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Optimization Centre (OR-Tools)</h1>
          <p className="page-subtitle">
            Configure tariff-aware load scheduling and deterministic safety constraints.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setScheduleRun(true)}
        >
          <Play size={15} />
          Run Schedule Solver
        </button>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Sliders size={16} color="#38bdf8" />
              Solver Parameters
            </h2>
            {scheduleRun && <StatusBadge variant="success" label="Optimal Solution Found" />}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="form-group">
              <label className="form-label">
                Target Peak Demand Cap: <span className="mono">{peakCap} kW</span>
              </label>
              <input
                type="range"
                min="800"
                max="1500"
                step="25"
                value={peakCap}
                onChange={(e) => setPeakCap(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Tariff Cost Weight: <span className="mono">{tariffWeight}</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={tariffWeight}
                onChange={(e) => setTariffWeight(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <ShieldAlert size={16} color="#10b981" />
              Deterministic Safety Constraints
            </h2>
            <StatusBadge variant="success" label="Enforced in Python" />
          </div>
          <div className="log-list">
            <div className="log-item">
              <StatusBadge variant="danger" label="LOCKED" />
              <div>
                <strong style={{ fontSize: 13 }}>Critical Hospital Equipment</strong>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>
                  ICU life support, surgical HVAC, and emergency power are permanently excluded from shedding.
                </p>
              </div>
            </div>
            <div className="log-item">
              <StatusBadge variant="info" label="VIRTUAL" />
              <div>
                <strong style={{ fontSize: 13 }}>Simulation-Only Execution</strong>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>
                  All autonomous control actions execute strictly in the virtual simulator, never on physical hardware.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
