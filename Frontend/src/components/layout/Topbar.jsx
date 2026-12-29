import React from 'react';
import { Calendar, Menu } from 'lucide-react';
import ThorHammerLogo from '../common/ThorHammerLogo';

export default function Topbar({ pageTitle, onToggleSidebar }) {
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
        >
          <Menu size={18} />
        </button>
        <div className="topbar-brand-inline">
          <ThorHammerLogo size={19} />
          <span className="topbar-page-title">VOLTARA AI</span>
          <span className="topbar-divider">/</span>
          <span className="topbar-full-name">{pageTitle}</span>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-date mono">
          <Calendar size={14} color="#00D9FF" />
          <span>{formattedDate}</span>
        </div>
      </div>
    </header>
  );
}
