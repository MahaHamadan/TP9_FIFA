import React from 'react';

export default function AlertBanner({ type = 'danger', children, onClose }) {
  if (!children) return null;
  const icon = type === 'success' ? 'bi-check-circle' : type === 'warning' ? 'bi-exclamation-triangle' : 'bi-exclamation-octagon';

  return (
    <div className={`alert-banner alert-banner--${type}`} role="alert">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <div>{children}</div>
      {onClose && (
        <button type="button" className="alert-banner__close" onClick={onClose} aria-label="Fermer le message">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
