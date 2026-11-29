import React from 'react';
import { Link } from 'react-router-dom';

export default function EntityNotFound({ icon = 'bi-search', title = 'Élément introuvable', message, backTo, backLabel }) {
  return (
    <div className="entity-missing">
      <span className="entity-missing__icon"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <span className="eyebrow">Hors-jeu</span>
      <h1>{title}</h1>
      <p>{message || 'Cet élément n’existe pas ou a été supprimé.'}</p>
      {backTo && (
        <Link className="btn btn-hub" to={backTo}>
          <i className="bi bi-arrow-left" aria-hidden="true" /> {backLabel || 'Retour'}
        </Link>
      )}
    </div>
  );
}
