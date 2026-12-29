import React, { useState } from 'react';
import { Building2, Plus, Trash2, RefreshCw } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import { ENVIRONMENT_TYPES } from '../data/mockData';
import { energyApi } from '../services/api';

export default function EnvironmentManagementPage({
  environments,
  setEnvironments,
  onRefresh,
  backendStatus,
}) {
  const [form, setForm] = useState({
    name: '',
    environment_type: 'factory',
    location: '',
    peak_capacity_kw: 1500,
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await energyApi.createEnvironment({
        ...form,
        peak_capacity_kw: Number(form.peak_capacity_kw),
        is_active: true,
      });
      setEnvironments((prev) => [...prev, response.data]);
      setForm({ name: '', environment_type: 'factory', location: '', peak_capacity_kw: 1500 });
      setFeedback({ type: 'success', text: 'Environment saved to Django backend.' });
    } catch {
      const localItem = {
        id: Date.now(),
        ...form,
        peak_capacity_kw: Number(form.peak_capacity_kw),
        is_active: true,
      };
      setEnvironments((prev) => [...prev, localItem]);
      setForm({ name: '', environment_type: 'factory', location: '', peak_capacity_kw: 1500 });
      setFeedback({
        type: 'info',
        text: 'Backend offline — added environment to local preview state.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await energyApi.deleteEnvironment(id);
    } catch {
      // Fallback to local state removal when previewing offline
    }
    setEnvironments((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Environment Management</h1>
          <p className="page-subtitle">
            Register and monitor industrial factories, hospitals, government buildings, commercial plazas, and smart cities.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onRefresh}>
          <RefreshCw size={15} />
          Sync with Backend
        </button>
      </div>

      <div className="grid-2-1">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Building2 size={16} color="#38bdf8" />
              Monitored Environments ({environments.length})
            </h2>
            <StatusBadge
              variant={backendStatus === 'healthy' ? 'success' : 'warning'}
              label={backendStatus === 'healthy' ? 'Synced' : 'Local Preview'}
            />
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Facility Name</th>
                  <th>Sector</th>
                  <th>Location</th>
                  <th>Peak Capacity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {environments.map((env) => (
                  <tr key={env.id}>
                    <td><strong>{env.name}</strong></td>
                    <td>
                      <StatusBadge variant="info" label={env.environment_type} />
                    </td>
                    <td style={{ color: '#94a3b8' }}>{env.location || '—'}</td>
                    <td className="mono">{Number(env.peak_capacity_kw).toLocaleString()} kW</td>
                    <td>
                      <StatusBadge
                        variant={env.is_active ? 'success' : 'neutral'}
                        label={env.is_active ? 'Active' : 'Paused'}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(env.id)}
                        title="Remove environment"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Plus size={16} color="#38bdf8" />
              Add New Environment
            </h2>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Facility / Zone Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Central Metro Hospital"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Environment Type</label>
              <select
                className="form-control"
                value={form.environment_type}
                onChange={(e) => setForm({ ...form, environment_type: e.target.value })}
              >
                {ENVIRONMENT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., District 4"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Peak Capacity (kW)</label>
              <input
                type="number"
                className="form-control mono"
                min="10"
                step="10"
                value={form.peak_capacity_kw}
                onChange={(e) => setForm({ ...form, peak_capacity_kw: e.target.value })}
                required
              />
            </div>

            {feedback && (
              <StatusBadge variant={feedback.type} label={feedback.text} />
            )}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Plus size={16} />
              {submitting ? 'Creating...' : 'Register Environment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
