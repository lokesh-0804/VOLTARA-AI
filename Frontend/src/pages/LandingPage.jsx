import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  UploadCloud,
  BarChart3,
  Bot,
  Sliders,
  Cpu,
  CheckCircle2,
  Mail,
  Send,
  Menu,
  X,
} from 'lucide-react';
import ThorHammerLogo from '../components/common/ThorHammerLogo';
import StatusBadge from '../components/common/StatusBadge';

const FEATURES = [
  {
    icon: UploadCloud,
    title: 'CSV & Excel Telemetry Pipeline',
    desc: 'Automated schema validation, duplicate detection, missing-value handling, and time-feature extraction using Pandas & NumPy.',
  },
  {
    icon: BarChart3,
    title: 'Interval-Accurate kWh & Cost',
    desc: 'Computes real energy consumption (power_kw × time interval), tariff-based electricity costs, and equipment-level breakdowns.',
  },
  {
    icon: Zap,
    title: 'ML Forecasting & Anomalies',
    desc: 'Chronological train/test preparation for Linear Regression, Random Forest, XGBoost, and Isolation Forest anomaly detection.',
  },
  {
    icon: Bot,
    title: 'NVIDIA AI Energy Assistant',
    desc: 'Interactive floating assistant connected to your uploaded datasets for root-cause explanations, forecasts, and savings guidance.',
  },
  {
    icon: Sliders,
    title: 'OR-Tools Load Optimization',
    desc: 'Tariff-aware schedule optimization that shaves peak demand while respecting operational requirements.',
  },
  {
    icon: ShieldCheck,
    title: 'Deterministic Safety Locks',
    desc: 'Critical hospital and life-support equipment are permanently protected in Python; all autonomous actions run in a virtual simulator.',
  },
];

const TECH_STACK = [
  { name: 'React + Vite', role: 'Responsive Control-Room UI & Recharts' },
  { name: 'Django REST Framework', role: 'Secure API, Auth & Data Pipeline' },
  { name: 'Pandas & NumPy', role: 'Interval kWh Math & Preprocessing' },
  { name: 'Scikit-Learn & XGBoost', role: 'Demand Forecasting & Anomalies' },
  { name: 'Google OR-Tools', role: 'Constraint-Safe Schedule Solver' },
  { name: 'NVIDIA NIM AI', role: 'Contextual Energy Intelligence' },
];

export default function LandingPage({ onGetStarted, backendStatus }) {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactSent(true);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="site-shell">
      {/* Top Website Navbar */}
      <header className="site-nav">
        <div className="site-nav-inner">
          <a href="#home" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <ThorHammerLogo size={32} />
            <div>
              <div className="brand-title" style={{ fontSize: 16 }}>VOLTARA AI</div>
              <div style={{ fontSize: 10, color: '#f59e0b', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Energy Intelligence
              </div>
            </div>
          </a>

          <nav className="site-nav-links" aria-label="Website Navigation">
            <a href="#home" className="site-nav-link">Home</a>
            <a href="#about" className="site-nav-link">About</a>
            <a href="#features" className="site-nav-link">Features</a>
            <a href="#technology" className="site-nav-link">Technology</a>
            <a href="#contact" className="site-nav-link">Contact</a>
          </nav>

          <div className="site-nav-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onGetStarted}
            >
              Get Started <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMobileMenu((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {mobileMenu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenu && (
          <div style={{ padding: '12px 24px 18px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <a href="#home" className="site-nav-link" onClick={() => setMobileMenu(false)}>Home</a>
            <a href="#about" className="site-nav-link" onClick={() => setMobileMenu(false)}>About</a>
            <a href="#features" className="site-nav-link" onClick={() => setMobileMenu(false)}>Features</a>
            <a href="#technology" className="site-nav-link" onClick={() => setMobileMenu(false)}>Technology</a>
            <a href="#contact" className="site-nav-link" onClick={() => setMobileMenu(false)}>Contact</a>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="site-section">
        <div className="hero-grid">
          <div>
            <StatusBadge
              variant={backendStatus === 'healthy' ? 'success' : 'warning'}
              icon={<Zap size={12} />}
              label="Autonomous Multi-Agent Energy Platform"
            />
            <h1 className="hero-title">
              Intelligent Energy. <span className="hero-accent">Optimized Future.</span>
            </h1>
            <p style={{ fontSize: 16, color: '#a1a1aa', maxWidth: 600, marginBottom: 26, lineHeight: 1.65 }}>
              VOLTARA AI monitors, forecasts, investigates, and autonomously optimizes electricity
              consumption across industrial factories, hospitals, government buildings, commercial
              plazas, and smart cities—while enforcing deterministic safety constraints.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onGetStarted}
              >
                Get Started <ArrowRight size={16} />
              </button>
              <a href="#features" className="btn btn-secondary">
                Explore Features
              </a>
            </div>
          </div>

          <div className="card card-glow" style={{ padding: 24 }}>
            <div className="card-header">
              <h2 className="card-title">
                <Cpu size={17} color="#f59e0b" />
                Platform Capabilities
              </h2>
              <StatusBadge variant="success" label="Production Ready" />
            </div>
            <div className="log-list">
              {[
                'Real interval-based kWh & tariff cost calculations',
                'CSV & XLSX dataset validation with Pandas & NumPy',
                'Equipment-level peak & idle waste diagnostics',
                'NVIDIA AI Energy Assistant grounded in your data',
                'Virtual equipment simulator with hospital safety locks',
              ].map((item, idx) => (
                <div key={idx} className="log-item" style={{ padding: '10px 12px' }}>
                  <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span style={{ fontSize: 13, color: '#e4e4e7' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="site-section" style={{ paddingTop: 28 }}>
        <div className="card" style={{ padding: 28 }}>
          <div className="grid-2" style={{ marginBottom: 0, alignItems: 'center' }}>
            <div>
              <StatusBadge variant="info" label="About VOLTARA AI" />
              <h2 className="page-title" style={{ marginTop: 12, marginBottom: 10 }}>
                Built for Critical Infrastructure &amp; Industrial Scale
              </h2>
              <p style={{ color: '#a1a1aa', lineHeight: 1.7 }}>
                Modern facilities lose up to 20–30% of electricity spend to unmonitored peak demand
                charges and after-hours equipment waste. VOLTARA AI combines deterministic engineering
                guardrails with machine learning and NVIDIA AI reasoning to turn raw smart-meter
                datasets into actionable, zero-risk energy schedules.
              </p>
            </div>
            <div className="grid-2" style={{ marginBottom: 0 }}>
              <div className="log-item" style={{ flexDirection: 'column', gap: 4 }}>
                <strong className="mono" style={{ fontSize: 22, color: '#f59e0b' }}>5 Sectors</strong>
                <span style={{ fontSize: 12.5, color: '#a1a1aa' }}>Factories, Hospitals, Gov, Commercial, Smart Cities</span>
              </div>
              <div className="log-item" style={{ flexDirection: 'column', gap: 4 }}>
                <strong className="mono" style={{ fontSize: 22, color: '#10b981' }}>100% Safe</strong>
                <span style={{ fontSize: 12.5, color: '#a1a1aa' }}>Critical hospital loads locked from shedding</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="site-section" style={{ paddingTop: 28 }}>
        <div style={{ marginBottom: 24 }}>
          <StatusBadge variant="info" label="Capabilities" />
          <h2 className="page-title" style={{ marginTop: 10 }}>Core Platform Features</h2>
        </div>
        <div className="grid-3">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="card">
                <div className="stat-icon" style={{ marginBottom: 14 }}>
                  <Icon size={18} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: '#a1a1aa', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technology Section */}
      <section id="technology" className="site-section" style={{ paddingTop: 28 }}>
        <div style={{ marginBottom: 24 }}>
          <StatusBadge variant="success" label="Architecture" />
          <h2 className="page-title" style={{ marginTop: 10 }}>Technology Stack</h2>
        </div>
        <div className="grid-3">
          {TECH_STACK.map((tech) => (
            <div key={tech.name} className="log-item" style={{ flexDirection: 'column', gap: 4 }}>
              <strong style={{ fontSize: 15, color: '#f8fafc' }}>{tech.name}</strong>
              <span style={{ fontSize: 13, color: '#a1a1aa' }}>{tech.role}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="site-section" style={{ paddingTop: 28 }}>
        <div className="card" style={{ maxWidth: 680, margin: '0 auto' }}>
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Mail size={17} color="#f59e0b" />
                Contact &amp; Deployment Inquiries
              </h2>
              <p className="card-subtitle">Request enterprise onboarding or R&amp;D collaboration</p>
            </div>
          </div>

          {contactSent ? (
            <div className="log-item" style={{ borderColor: 'rgba(16, 185, 129, 0.4)' }}>
              <CheckCircle2 size={18} color="#10b981" />
              <div>
                <strong>Message Received</strong>
                <p style={{ fontSize: 12.5, color: '#a1a1aa' }}>
                  Thank you for reaching out to VOLTARA AI. Our team will respond shortly.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Work Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@company.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="Tell us about your facility or energy optimization goals..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                <Send size={15} /> Send Message
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="site-footer-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ThorHammerLogo size={24} />
            <strong style={{ color: '#f8fafc' }}>VOLTARA AI</strong>
            <span>— Autonomous Multi-Agent Energy Optimization System</span>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <a href="#about" className="site-nav-link">About</a>
            <a href="#features" className="site-nav-link">Features</a>
            <a href="#technology" className="site-nav-link">Technology</a>
            <a href="#contact" className="site-nav-link">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
