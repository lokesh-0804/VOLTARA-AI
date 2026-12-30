import React from 'react';

export default function StatusBadge({ variant = 'info', label, icon = null }) {
  return (
    <span className={`badge badge-${variant}`}>
      {icon}
      <span>{label}</span>
    </span>
  );
}
