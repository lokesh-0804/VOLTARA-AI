import React from 'react';

export default function ThorHammerLogo({ size = 28 }) {
  return (
    <img
      src="/voltara-logo.png"
      alt="VOLTARA AI Logo"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: '7px',
        objectFit: 'cover',
        display: 'block',
        border: '1px solid rgba(245, 158, 11, 0.35)',
      }}
    />
  );
}
