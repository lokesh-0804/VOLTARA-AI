import React, { useEffect, useState } from 'react';

export default function StatCard({
  label,
  value,
  numericTarget = null,
  prefix = '',
  suffix = '',
  decimals = 0,
  icon,
  delta,
  deltaPositive = true,
  accentColor = null,
  subtext,
}) {
  const [displayNum, setDisplayNum] = useState(numericTarget ?? 0);

  useEffect(() => {
    if (numericTarget === null || Number.isNaN(Number(numericTarget))) return;
    const target = Number(numericTarget);
    const start = 0;
    const duration = 550;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayNum(start + (target - start) * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget]);

  const formattedValue =
    numericTarget !== null
      ? `${prefix}${Number(displayNum).toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })}${suffix}`
      : value;

  return (
    <div
      className="stat-card"
      style={accentColor ? { borderColor: `${accentColor}66` } : undefined}
    >
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <div
          className="stat-icon"
          style={
            accentColor
              ? {
                  color: accentColor,
                  borderColor: `${accentColor}55`,
                  background: `${accentColor}1a`,
                }
              : undefined
          }
        >
          {icon}
        </div>
      </div>
      <div className="stat-value mono">{formattedValue}</div>
      <div className="stat-footer">
        <span>{subtext}</span>
        {delta && (
          <span className={deltaPositive ? 'delta-positive' : 'delta-negative'}>
            {delta}
          </span>
        )}
      </div>
    </div>
  );
}
