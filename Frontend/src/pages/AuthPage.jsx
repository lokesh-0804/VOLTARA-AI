import React, { useState } from 'react';
import { ArrowLeft, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import ThorHammerLogo from '../components/common/ThorHammerLogo';
import { energyApi } from '../services/api';

export default function AuthPage({ initialMode = 'login', onAuthSuccess, onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response =
        mode === 'register'
          ? await energyApi.register({ name, email, password })
          : await energyApi.login({ email, password });

      onAuthSuccess(response.data.token, response.data.user);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          'Authentication failed. Ensure the Django backend is running on port 8000.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 18 }}
          onClick={onBack}
        >
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <ThorHammerLogo size={36} />
          <div>
            <h1 className="brand-title" style={{ fontSize: 18 }}>VOLTARA AI</h1>
            <p style={{ fontSize: 12, color: '#a1a1aa' }}>
              {mode === 'login' ? 'Sign in to Control Room' : 'Create Operator Account'}
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 18 }}>
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${mode === 'login' ? 'active-filter' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            <LogIn size={14} /> Login
          </button>
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${mode === 'register' ? 'active-filter' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            <UserPlus size={14} /> Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g., Lokesh Kumar"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="operator@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Minimum 6 characters"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 8,
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#fca5a5',
                fontSize: 12.5,
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading
              ? 'Authenticating...'
              : mode === 'login'
              ? 'Sign In to Dashboard'
              : 'Create Account & Launch'}
          </button>
        </form>
      </div>
    </div>
  );
}
