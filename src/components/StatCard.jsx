import React from 'react';

export default function StatCard({ label, value, icon, caption, accent = 'green', loading = false }) {
  return (
    <article className={`stat-card stat-card--${accent}`}>
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        <span className="stat-card__icon" aria-hidden="true">
          <i className={`bi ${icon}`} />
        </span>
      </div>
      <div className="stat-card__value">
        {loading ? <span className="skeleton skeleton--number" /> : value}
      </div>
      {caption && <p className="stat-card__caption">{caption}</p>}
      <span className="stat-card__accent" aria-hidden="true" />
    </article>
  );
}
