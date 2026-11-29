import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Brand from '../components/Brand';
import { selectCurrentUser } from '../redux/selectors';

export default function NotFoundPage() {
  const currentUser = useSelector(selectCurrentUser);

  return (
    <div className="not-found-page">
      <div className="not-found-page__bg" aria-hidden="true" />
      <header className="not-found-page__header">
        <Link to="/" aria-label="Football Hub — Accueil">
          <Brand light />
        </Link>
        <Link className="btn btn-outline-light btn-sm" to="/">
          Retour à l’accueil
        </Link>
      </header>
      <div className="not-found-page__content">
        <span className="not-found-page__code">404</span>
        <span className="not-found-page__ball" aria-hidden="true">
          <i className="bi bi-dribbble" />
        </span>
        <h1>Hors-jeu.</h1>
        <p>Cette page n’existe pas ou a été déplacée. Revenez sur le terrain.</p>
        <Link className="btn btn-neon" to={currentUser ? '/dashboard' : '/'}>
          {currentUser ? 'Retour au tableau de bord' : 'Découvrir Football Hub'}
          <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
