import React from 'react';
import { Link } from 'react-router-dom';

export default function EmptyState({
  icon = 'bi-inbox',
  title = 'Aucun résultat',
  message = 'Aucune donnée ne correspond à votre recherche.',
  action,
}) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <i className={`bi ${icon}`} />
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action?.to && (
        <Link className="btn btn-hub" to={action.to}>
          {action.icon && <i className={`bi ${action.icon}`} aria-hidden="true" />} {action.label}
        </Link>
      )}
      {action?.onClick && (
        <button type="button" className="btn btn-hub" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
