import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  TrendingUp,
  DollarSign,
  Trash2,
  ArrowRight,
  Table as TableIcon,
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';
import StatCard from '../components/common/StatCard';
import { energyApi } from '../services/api';

const SCHEMA_COLUMNS = [
  { name: 'timestamp', required: true, desc: 'ISO datetime for interval & chronological splitting' },
  { name: 'power_kw', required: true, desc: 'Power reading in kilowatts (kW)' },
  { name: 'electricity_price / _per_kwh', required: false, desc: 'Tariff per kWh for cost calculation' },
  { name: 'equipment', required: false, desc: 'Equipment name/category for breakdown' },
  { name: 'occupancy', required: false, desc: 'Facility occupancy count or %' },
  { name: 'temperature / _c', required: false, desc: 'Ambient temperature (°C)' },
];

export default function DatasetUploadPage({
  environments,
  activeDataset,
  onDatasetLoaded,
  onNavigate,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [environmentId, setEnvironmentId] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const [invalidReport, setInvalidReport] = useState(null);
  const [datasets, setDatasets] = useState([]);
  const [loadingList, setLoadingList] = useState(false);

  const fetchDatasets = async () => {
    setLoadingList(true);
    try {
      const res = await energyApi.getDatasets();
      setDatasets(Array.isArray(res.data) ? res.data : []);
    } catch {
      // Backend may be offline
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);

  const processUpload = async (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx'].includes(ext)) {
      setErrorMsg('Unsupported file format. Please upload a .csv or .xlsx file.');
      return;
    }

    setSelectedFile(file);
    setUploading(true);
    setUploadProgress(0);
    setErrorMsg(null);
    setInvalidReport(null);

    const formData = new FormData();
    formData.append('file', file);
    if (environmentId) {
      formData.append('environment_id', environmentId);
    }

    try {
      const res = await energyApi.uploadDataset(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(pct);
        }
      });
      setUploadProgress(100);
      onDatasetLoaded(res.data);
      fetchDatasets();
    } catch (err) {
      const respData = err.response?.data;
      if (respData?.dataset?.validation_summary) {
        setInvalidReport(respData.dataset.validation_summary);
        setErrorMsg(respData.error || 'Dataset validation failed.');
      } else {
        setErrorMsg(
          respData?.error || 'Upload failed. Ensure the Django backend is running on port 8000.'
        );
      }
      fetchDatasets();
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processUpload(file);
  };

  const handleSelectExisting = async (id) => {
    try {
      const res = await energyApi.getDatasetDetail(id);
      if (res.data.validation_status === 'invalid') {
        setInvalidReport(res.data.validation_summary);
        setErrorMsg('Selected dataset failed validation and cannot be analyzed.');
      } else {
        setErrorMsg(null);
        setInvalidReport(null);
        onDatasetLoaded(res.data);
      }
    } catch {
      setErrorMsg('Could not load dataset details from backend.');
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await energyApi.deleteDataset(id);
      if (activeDataset?.id === id) {
        onDatasetLoaded(null);
      }
      fetchDatasets();
    } catch {
      setErrorMsg('Failed to delete dataset.');
    }
  };

  const validation = activeDataset?.validation_summary;
  const preprocessing = activeDataset?.preprocessing_summary;
  const analytics = activeDataset?.analytics_summary;
  const mlPrep = activeDataset?.ml_preparation;
  const preview = analytics?.preview_data;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dataset Upload & Energy Analysis</h1>
          <p className="page-subtitle">
            Upload CSV or XLSX datasets for Pandas validation, interval-based kWh calculation, cost analysis, and ML preparation.
          </p>
        </div>
        {activeDataset && (
          <StatusBadge
            variant={activeDataset.validation_status === 'valid' ? 'success' : 'warning'}
            label={`Measured: ${activeDataset.original_filename}`}
          />
        )}
      </div>

      {/* Upload + Schema */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <UploadCloud size={17} color="#38bdf8" />
              Upload Telemetry Dataset
            </h2>
            <StatusBadge variant="info" label=".CSV / .XLSX" />
          </div>

          <div className="form-group" style={{ marginBottom: 14 }}>
            <label className="form-label">Associate with Environment (Optional)</label>
            <select
              className="form-control"
              value={environmentId}
              onChange={(e) => setEnvironmentId(e.target.value)}
            >
              <option value="">-- General / Unassigned --</option>
              {environments.map((env) => (
                <option key={env.id} value={env.id}>
                  {env.name} ({env.environment_type})
                </option>
              ))}
            </select>
          </div>

          <label
            className="dropzone"
            style={{
              display: 'block',
              borderColor: isDragging ? '#38bdf8' : undefined,
              background: isDragging ? 'rgba(56, 189, 248, 0.08)' : undefined,
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={(e) => processUpload(e.target.files?.[0])}
              style={{ display: 'none' }}
              disabled={uploading}
            />
            <UploadCloud size={36} color="#38bdf8" style={{ marginBottom: 10 }} />
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {uploading ? 'Uploading & Processing...' : 'Drag & drop CSV or XLSX here, or click to browse'}
            </div>
            <div style={{ fontSize: 12.5, color: '#94a3b8' }}>
              Processed on Django backend using Pandas & NumPy
            </div>
            {selectedFile && !uploading && (
              <div style={{ marginTop: 12 }}>
                <StatusBadge variant="info" label={`Last selected: ${selectedFile.name}`} />
              </div>
            )}
          </label>

          {uploading && (
            <div style={{ marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                <span>Uploading & running Pandas analysis...</span>
                <span className="mono">{uploadProgress}%</span>
              </div>
              <div style={{ height: 6, background: '#091120', borderRadius: 4, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${uploadProgress}%`,
                    height: '100%',
                    background: '#38bdf8',
                    transition: 'width 150ms ease',
                  }}
                />
              </div>
            </div>
          )}

          {errorMsg && (
            <div
              style={{
                marginTop: 14,
                padding: '12px 14px',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#fca5a5',
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                <XCircle size={16} />
                <span>{errorMsg}</span>
              </div>
              {invalidReport?.errors?.length > 0 && (
                <ul style={{ marginTop: 8, paddingLeft: 20 }}>
                  {invalidReport.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <CheckCircle2 size={17} color="#10b981" />
              Expected Schema & Validation Rules
            </h2>
          </div>
          <div className="log-list">
            {SCHEMA_COLUMNS.map((col) => (
              <div key={col.name} className="log-item">
                <CheckCircle2
                  size={15}
                  color={col.required ? '#38bdf8' : '#10b981'}
                  style={{ marginTop: 2, flexShrink: 0 }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="mono" style={{ fontSize: 13, fontWeight: 600 }}>
                      {col.name}
                    </span>
                    <StatusBadge
                      variant={col.required ? 'info' : 'neutral'}
                      label={col.required ? 'Required' : 'Optional'}
                    />
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{col.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Real Backend Analysis Results */}
      {activeDataset && analytics && (
        <>
          <div className="kpi-grid">
            <StatCard
              label="Total Energy (Measured)"
              value={`${analytics.total_energy_kwh.toLocaleString()} kWh`}
              icon={<Zap size={18} />}
              delta={`${preprocessing?.median_interval_hours}h step`}
              deltaPositive
              subtext={`${activeDataset.row_count.toLocaleString()} cleaned records`}
            />
            <StatCard
              label="Average / Min Power"
              value={`${analytics.avg_power_kw.toLocaleString()} kW`}
              icon={<TrendingUp size={18} />}
              delta={`Min: ${analytics.min_power_kw} kW`}
              deltaPositive
              subtext={`Facility Avg: ${analytics.facility_avg_power_kw} kW`}
            />
            <StatCard
              label="Peak Demand (Measured)"
              value={`${analytics.facility_peak_power_kw.toLocaleString()} kW`}
              icon={<AlertTriangle size={18} />}
              delta={`Row Max: ${analytics.max_power_kw} kW`}
              deltaPositive={false}
              subtext="Facility simultaneous peak"
            />
            <StatCard
              label="Estimated Electricity Cost"
              value={
                analytics.estimated_total_cost !== null
                  ? `${analytics.estimated_total_cost.toLocaleString()}`
                  : 'N/A'
              }
              icon={<DollarSign size={18} />}
              delta="Tariff × kWh"
              deltaPositive
              subtext="Calculated from tariff column"
            />
          </div>

          {/* Validation + Preprocessing + ML Prep */}
          <div className="grid-3">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Validation Report</h2>
                <StatusBadge
                  variant={validation?.status === 'valid' ? 'success' : 'warning'}
                  label={validation?.status === 'valid' ? 'Clean' : 'Warnings'}
                />
              </div>
              <div style={{ fontSize: 12.5, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>Raw Rows: <strong className="mono">{validation?.total_rows_raw}</strong></div>
                <div>Duplicates Found: <strong className="mono">{validation?.duplicate_count}</strong></div>
                <div>
                  Columns:{' '}
                  <span className="mono">
                    {validation?.detected_columns?.join(', ')}
                  </span>
                </div>
                {validation?.warnings?.length > 0 && (
                  <div style={{ marginTop: 6, color: '#fbbf24' }}>
                    {validation.warnings.map((w, i) => (
                      <div key={i}>• {w}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Pandas Preprocessing</h2>
                <StatusBadge variant="info" label={`${preprocessing?.final_rows} Rows`} />
              </div>
              <div style={{ fontSize: 12.5, color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {preprocessing?.actions?.map((act, idx) => (
                  <div key={idx}>• {act}</div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">ML & Optimization Status</h2>
                <StatusBadge variant="warning" label="Training Required" />
              </div>
              <p style={{ fontSize: 12.5, color: '#94a3b8', marginBottom: 10 }}>
                {mlPrep?.message}
              </p>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginBottom: 12 }}>
                Split: <span className="mono">{mlPrep?.chronological_split?.train_rows} train</span> /{' '}
                <span className="mono">{mlPrep?.chronological_split?.test_rows} test</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('analytics')}
              >
                Open Full Energy Analytics <ArrowRight size={14} />
              </button>
            </div>
          </div>

          {/* Interactive Charts */}
          <div className="grid-2">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Daily Energy Consumption (kWh)</h2>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={analytics.daily_consumption}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1c2c4a" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={11} unit=" kWh" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f1a2e',
                        border: '1px solid #29406b',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="energy_kwh" name="Daily Energy (kWh)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Hourly Peak Demand & Energy</h2>
              </div>
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <LineChart data={analytics.hourly_profile}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1c2c4a" />
                    <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} unit=" kW" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f1a2e',
                        border: '1px solid #29406b',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="facility_avg_kw" name="Facility Avg (kW)" stroke="#2563eb" strokeWidth={2} />
                    <Line type="monotone" dataKey="facility_peak_kw" name="Facility Peak (kW)" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Original Dataset Preview Table */}
          {preview?.rows?.length > 0 && (
            <div className="card" style={{ marginBottom: 22 }}>
              <div className="card-header">
                <h2 className="card-title">
                  <TableIcon size={16} color="#38bdf8" />
                  Original Dataset Preview
                </h2>
                <StatusBadge
                  variant="info"
                  label={`Showing ${preview.showing_rows} of ${preview.total_rows.toLocaleString()} rows`}
                />
              </div>
              <div className="table-wrapper" style={{ maxHeight: 340, overflowY: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      {preview.columns.map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {preview.rows.map((row, idx) => (
                      <tr key={idx}>
                        {preview.columns.map((col) => (
                          <td key={col} className="mono" style={{ fontSize: 12 }}>
                            {row[col] !== null && row[col] !== undefined ? String(row[col]) : '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Uploaded Datasets History */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">
            <FileSpreadsheet size={16} color="#38bdf8" />
            Uploaded Datasets ({datasets.length})
          </h2>
          {loadingList && <StatusBadge variant="info" label="Refreshing..." />}
        </div>
        {datasets.length === 0 ? (
          <p style={{ color: '#94a3b8', fontSize: 13 }}>
            No datasets uploaded yet. Drop a CSV or XLSX file above to begin analysis.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Filename</th>
                  <th>Format</th>
                  <th>Records</th>
                  <th>Validation</th>
                  <th>Model Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {datasets.map((ds) => (
                  <tr
                    key={ds.id}
                    onClick={() => handleSelectExisting(ds.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="mono"><strong>{ds.original_filename}</strong></td>
                    <td className="mono">{ds.file_format.toUpperCase()}</td>
                    <td className="mono">{ds.row_count}</td>
                    <td>
                      <StatusBadge
                        variant={
                          ds.validation_status === 'valid'
                            ? 'success'
                            : ds.validation_status === 'warnings'
                            ? 'warning'
                            : 'danger'
                        }
                        label={ds.validation_status}
                      />
                    </td>
                    <td>
                      <StatusBadge variant="neutral" label={ds.model_status} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={(e) => handleDelete(e, ds.id)}
                        title="Delete dataset"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
