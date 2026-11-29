import React from 'react';
import { Link } from 'react-router-dom';

export default function PageHeader({ eyebrow, title, description, actions, backTo, backLabel = 'Retour' }) {
  return (
    <header className="page-heading">
      <div className="page-heading__copy">
        {backTo && (
          <Link className="back-link" to={backTo}>
            <i className="bi bi-arrow-left" aria-hidden="true" /> {backLabel}
          </Link>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-heading__actions">{actions}</div>}
    </header>
  );
}
