import React from 'react';
import { Settings, ShieldCheck, Server } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function SettingsPage({ backendStatus, onCheckHealth }) {
  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Settings</h1>
          <p className="page-subtitle">
            Backend connectivity, security boundaries, and simulation guardrails.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Server size={16} color="#38bdf8" />
              Django Backend Connection
            </h2>
            <StatusBadge
              variant={backendStatus === 'healthy' ? 'success' : 'warning'}
              label={backendStatus === 'healthy' ? 'Connected' : 'Offline'}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">REST API Base URL</label>
            <input type="text" className="form-control mono" value={apiUrl} readOnly />
          </div>
          <button type="button" className="btn btn-primary" onClick={onCheckHealth}>
            Test /api/health/ Connection
          </button>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <ShieldCheck size={16} color="#10b981" />
              Security & API Key Policy
            </h2>
          </div>
          <div className="log-list">
            <div className="log-item">
              <Settings size={16} color="#38bdf8" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ fontSize: 13 }}>Server-Side Secrets Only</strong>
                <p style={{ fontSize: 12.5, color: '#94a3b8' }}>
                  The NVIDIA API key is stored strictly in Django backend environment variables and is never exposed to the React client.
                </p>
              </div>
            </div>
            <div className="log-item">
              <ShieldCheck size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ fontSize: 13 }}>Simulated Execution Only</strong>
                <p style={{ fontSize: 12.5, color: '#94a3b8' }}>
                  VOLTARA AI never controls real physical infrastructure; all actions run inside the virtual equipment simulator.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
