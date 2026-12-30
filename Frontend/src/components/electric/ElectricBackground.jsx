import React, { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';

const PARTICLES = [
  { left: '14%', top: '24%', delay: '0s' },
  { left: '32%', top: '70%', delay: '2.5s' },
  { left: '52%', top: '20%', delay: '4.5s' },
  { left: '72%', top: '62%', delay: '1.8s' },
  { left: '86%', top: '32%', delay: '3.6s' },
];

export default function ElectricBackground() {
  const [showThunder, setShowThunder] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowThunder(false), 1450);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {showThunder && (
        <div className="thunder-intro" aria-hidden="true">
          <div className="thunder-flash-bg" />
          <div className="thunder-shockwave" />
          <Zap size={84} strokeWidth={2.2} className="thunder-bolt-icon" />
        </div>
      )}
      <div className="electric-bg" aria-hidden="true">
        <div className="electric-grid-overlay" />
        <div className="electric-current-line line-1" />
        <div className="electric-current-line line-2" />
        <div className="electric-current-line line-3" />

        {/* Ambient Background Lightning Arcs */}
        <svg viewBox="0 0 100 180" className="bg-lightning-bolt bolt-1" fill="none">
          <polyline
            points="58,0 32,68 56,74 22,148 48,122 36,180"
            stroke="#F59E0B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg viewBox="0 0 100 180" className="bg-lightning-bolt bolt-2" fill="none">
          <polyline
            points="40,0 64,58 42,66 72,135 46,120 60,180"
            stroke="#E4E4E7"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <svg viewBox="0 0 100 180" className="bg-lightning-bolt bolt-3" fill="none">
          <polyline
            points="50,0 26,64 52,72 28,150"
            stroke="#10B981"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="electric-particle"
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
          />
        ))}
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: 70,
            opacity: 0.14,
          }}
        >
          <path
            d="M0,55 C280,95 520,15 760,55 C1000,95 1220,15 1440,55"
            fill="none"
            stroke="#00D9FF"
            strokeWidth="1.5"
            className="energy-flow-dash"
          />
        </svg>
      </div>
    </>
  );
}
