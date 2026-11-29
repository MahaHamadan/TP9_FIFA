import React from 'react';

export default function Brand({ light = false, compact = false, className = '' }) {
  return (
    <span className={`brand ${light ? 'brand--light' : ''} ${compact ? 'brand--compact' : ''} ${className}`}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="2.4" />
          <path
            d="M24 10.5L34 17L30.4 29H17.6L14 17L24 10.5Z"
            fill="currentColor"
          />
          <path
            d="M24 10.5V4.8M34 17L40 14.5M30.4 29L34 38M17.6 29L14 38M14 17L8 14.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="brand__copy">
          <span className="brand__name">
            FOOTBALL<span>HUB</span>
          </span>
          <span className="brand__tagline">Federation management</span>
        </span>
      )}
    </span>
  );
}
