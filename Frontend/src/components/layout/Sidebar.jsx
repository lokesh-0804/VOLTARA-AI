import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Building2,
  UploadCloud,
  BarChart3,
  TrendingUp,
  Bot,
  Sliders,
  Cpu,
  FileSpreadsheet,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  UserPlus,
  LogOut,
  Check,
  User,
  Home,
} from 'lucide-react';
import ThorHammerLogo from '../common/ThorHammerLogo';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'environments', label: 'Environment Management', icon: Building2 },
  { id: 'upload', label: 'Dataset Upload', icon: UploadCloud },
  { id: 'analytics', label: 'Energy Analytics', icon: BarChart3 },
  { id: 'forecasting', label: 'Demand Forecasting', icon: TrendingUp },
  { id: 'agents', label: 'AI Agent Monitoring', icon: Bot },
  { id: 'optimization', label: 'Optimization Centre', icon: Sliders },
  { id: 'simulation', label: 'Simulation Centre', icon: Cpu },
  { id: 'reports', label: 'Savings and Reports', icon: FileSpreadsheet },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const ACCOUNTS_STORAGE_KEY = 'voltara_user_accounts';
const ACTIVE_EMAIL_KEY = 'voltara_active_email';

function deriveDisplayName(email) {
  if (!email || !email.includes('@')) return 'Operator';
  const local = email.split('@')[0];
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default function Sidebar({
  activePage,
  onSelectPage,
  isOpen,
  onClose,
  collapsed,
  onToggleCollapse,
  onBackToHome,
}) {
  const [accounts, setAccounts] = useState(() => {
    try {
      const saved = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeEmail, setActiveEmail] = useState(() => {
    try {
      return localStorage.getItem(ACTIVE_EMAIL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [emailError, setEmailError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      if (activeEmail) {
        localStorage.setItem(ACTIVE_EMAIL_KEY, activeEmail);
      } else {
        localStorage.removeItem(ACTIVE_EMAIL_KEY);
      }
    } catch {
      // Storage unavailable
    }
  }, [accounts, activeEmail]);

  const activeAccount = accounts.find((acc) => acc.email === activeEmail) || null;

  const handleAddAccount = (e) => {
    e.preventDefault();
    const cleanedEmail = newEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    const displayName = newName.trim() || deriveDisplayName(cleanedEmail);
    setEmailError('');

    setAccounts((prev) => {
      const exists = prev.some((a) => a.email === cleanedEmail);
      if (exists) return prev;
      return [...prev, { email: cleanedEmail, name: displayName }];
    });
    setActiveEmail(cleanedEmail);
    setNewEmail('');
    setNewName('');
    setShowAddForm(false);
    setMenuOpen(false);
  };

  const handleSwitchAccount = (email) => {
    setActiveEmail(email);
    setShowAddForm(false);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    if (!activeAccount) return;
    const remaining = accounts.filter((a) => a.email !== activeAccount.email);
    setAccounts(remaining);
    setActiveEmail(remaining.length > 0 ? remaining[0].email : '');
    setShowAddForm(false);
    setMenuOpen(false);
  };

  const initials = activeAccount
    ? activeAccount.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : null;

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-brand" style={{ justifyContent: collapsed ? 'center' : 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-icon" style={{ padding: 0, overflow: 'hidden', border: 'none', background: 'transparent' }}>
              <ThorHammerLogo size={34} />
            </div>
            <div className="brand-text-group">
              <span className="brand-title">VOLTARA AI</span>
              <span className="brand-subtitle">Electric Control</span>
            </div>
          </div>
          {!collapsed && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: 5 }}
              onClick={onToggleCollapse}
              title="Collapse sidebar"
            >
              <ChevronLeft size={15} />
            </button>
          )}
        </div>

        {collapsed && (
          <div style={{ padding: '10px 12px 0', display: 'flex', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: 6 }}
              onClick={onToggleCollapse}
              title="Expand sidebar"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}

        <nav className="sidebar-nav" aria-label="Primary Navigation">
          <div className="nav-section-label">Operations</div>
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectPage(item.id);
                  onClose();
                }}
              >
                <Icon size={17} />
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}

          <div className="nav-section-label">Autonomous Control</div>
          {NAV_ITEMS.slice(5).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  onSelectPage(item.id);
                  onClose();
                }}
              >
                <Icon size={17} />
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Fixed Bottom Mail & Name Account Section */}
        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {menuOpen && !collapsed && (
            <div className="account-dropdown" role="menu">
              {accounts.length > 0 && (
                <>
                  <div style={{ fontSize: 10.5, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '2px 6px' }}>
                    Accounts
                  </div>
                  {accounts.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      className="account-menu-item"
                      onClick={() => handleSwitchAccount(acc.email)}
                    >
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontWeight: 600, fontSize: 12.5 }}>{acc.name}</div>
                        <div className="mono" style={{ fontSize: 11, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {acc.email}
                        </div>
                      </div>
                      {acc.email === activeEmail && <Check size={14} color="#10b981" />}
                    </button>
                  ))}
                  <div style={{ height: 1, background: 'rgba(255, 255, 255, 0.08)', margin: '2px 0' }} />
                </>
              )}

              {!showAddForm ? (
                <button
                  type="button"
                  className="account-menu-item"
                  style={{ color: '#f59e0b' }}
                  onClick={() => setShowAddForm(true)}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UserPlus size={14} /> Add another account
                  </span>
                </button>
              ) : (
                <form onSubmit={handleAddAccount} style={{ display: 'flex', flexDirection: 'column', gap: 7, padding: 4 }}>
                  <input
                    type="text"
                    className="form-control"
                    style={{ padding: '6px 9px', fontSize: 12 }}
                    placeholder="Display name (optional)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                  <input
                    type="email"
                    className="form-control"
                    style={{ padding: '6px 9px', fontSize: 12 }}
                    placeholder="Enter email address..."
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                  />
                  {emailError && (
                    <span style={{ fontSize: 11, color: '#ef4444' }}>{emailError}</span>
                  )}
                  <button type="submit" className="btn btn-primary btn-sm">
                    Add Account
                  </button>
                </form>
              )}

              {activeAccount && (
                <button
                  type="button"
                  className="account-menu-item"
                  style={{ color: '#ef4444' }}
                  onClick={handleLogout}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <LogOut size={14} /> Logout
                  </span>
                </button>
              )}
            </div>
          )}

          {onBackToHome && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ width: '100%', justifyContent: collapsed ? 'center' : 'flex-start' }}
              onClick={onBackToHome}
              title="Back to Home"
            >
              <Home size={15} />
              <span className="nav-label">Home</span>
            </button>
          )}

          <button
            type="button"
            className="account-trigger"
            onClick={() => {
              if (collapsed) {
                onToggleCollapse();
                setMenuOpen(true);
              } else {
                setMenuOpen((prev) => !prev);
              }
            }}
            title={activeAccount ? `${activeAccount.name} (${activeAccount.email})` : 'Add account email'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <div className="account-avatar">
                {initials || <User size={15} />}
                {activeAccount && <span className="account-online-dot" />}
              </div>
              <div className="account-meta" style={{ minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeAccount ? activeAccount.name : 'Operator'}
                </div>
                <div className="mono" style={{ fontSize: 11, color: activeAccount ? '#f59e0b' : '#9ca3af', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeAccount ? activeAccount.email : 'Add account email'}
                </div>
              </div>
            </div>
            <ChevronUp
              size={14}
              color="#9ca3af"
              className="account-chevron"
              style={{
                transform: menuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 160ms ease',
                flexShrink: 0,
              }}
            />
          </button>
        </div>
      </aside>
    </>
  );
}
