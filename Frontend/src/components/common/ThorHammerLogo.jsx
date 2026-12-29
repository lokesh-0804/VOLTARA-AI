import React from 'react';

export default function ThorHammerLogo({ size = 20, color = '#E4E4E7' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Hammer Head (Brushed Steel) */}
      <rect
        x="4"
        y="3.5"
        width="16"
        height="8.5"
        rx="2"
        fill="rgba(228, 228, 231, 0.14)"
        stroke={color}
        strokeWidth="1.8"
      />
      {/* Warm Gold Lightning Rune */}
      <polyline
        points="12.5,5 10.5,7.8 13,7.8 11,10.5"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Handle */}
      <path
        d="M10.5 12v8.2a1.5 1.5 0 0 0 3 0V12"
        stroke="#A1A1AA"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="21" r="1.2" fill="#F59E0B" />
    </svg>
  );
}
