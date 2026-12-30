import React from 'react';
import { TrendingUp, AlertCircle, CheckCircle2, UploadCloud } from 'lucide-react';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';

export default function DemandForecastingPage({ activeDataset, onNavigate }) {
  const mlPrep = activeDataset?.ml_preparation;

  if (!activeDataset || !mlPrep) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Demand Forecasting & ML Preparation</h1>
            <p className="page-subtitle">
              Upload a dataset to prepare chronological train/test splits for Linear Regression, Random Forest, XGBoost, and Isolation Forest.
            </p>
          </div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <TrendingUp size={40} color="#38bdf8" style={{ marginBottom: 12 }} />
          <h2 style={{ fontSize: 17, marginBottom: 6 }}>Dataset Required for ML Preparation</h2>
          <p style={{ color: '#94a3b8', marginBottom: 18 }}>
            No dataset is loaded yet. Upload a CSV or XLSX file to extract time features and prepare ML splits.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('upload')}
          >
            <UploadCloud size={16} /> Upload Dataset
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Demand Forecasting & ML Preparation</h1>
          <p className="page-subtitle">
            Prepared from <strong className="mono">{activeDataset.original_filename}</strong> — chronological 80/20 split ready for Phase 4 training.
          </p>
        </div>
        <StatusBadge variant="warning" icon={<AlertCircle size={13} />} label="Model Training Required" />
      </div>

      <div className="kpi-grid">
        <StatCard
          label="Model Status"
          value="Not Trained"
          icon={<AlertCircle size={18} />}
          subtext="No fabricated predictions"
        />
        <StatCard
          label="Training Split (80%)"
          value={`${mlPrep.chronological_split.train_rows} rows`}
          icon={<TrendingUp size={18} />}
          subtext="Chronological past"
        />
        <StatCard
          label="Test Split (20%)"
          value={`${mlPrep.chronological_split.test_rows} rows`}
          icon={<TrendingUp size={18} />}
          subtext="Chronological future"
        />
        <StatCard
          label="Extracted Features"
          value={String(mlPrep.feature_columns.length)}
          icon={<CheckCircle2 size={18} />}
          subtext={mlPrep.feature_columns.join(', ')}
        />
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <div className="card-header">
          <h2 className="card-title">ML Pipeline Readiness</h2>
          <StatusBadge variant="warning" label={mlPrep.model_status} />
        </div>
        <p style={{ color: '#cbd5e1', fontSize: 13.5, marginBottom: 16 }}>
          {mlPrep.message}
        </p>
        <div className="grid-3">
          {Object.entries(mlPrep.readiness).map(([key, info]) => (
            <div key={key} className="log-item" style={{ flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                <strong style={{ textTransform: 'capitalize' }}>{key.replace('_', ' ')}</strong>
                <StatusBadge
                  variant={info.ready ? 'success' : 'warning'}
                  label={info.ready ? 'Ready' : 'Needs Data'}
                />
              </div>
              <span style={{ fontSize: 12.5, color: '#94a3b8' }}>{info.reason}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
