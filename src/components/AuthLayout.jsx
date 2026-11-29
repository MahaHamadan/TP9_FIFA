import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Brand from './Brand';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectPlayers,
} from '../redux/selectors';

export default function AuthLayout({ kicker, title, subtitle, children }) {
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);

  return (
    <div className="auth-page">
      <aside className="auth-visual">
        <img src="/assets/stadium-hero.svg" alt="" aria-hidden="true" className="auth-visual__image" />
        <div className="auth-visual__shade" aria-hidden="true" />
        <div className="auth-visual__top">
          <Link to="/" aria-label="Football Hub — Accueil">
            <Brand light />
          </Link>
          <span className="auth-visual__tag">FEDERATION OS</span>
        </div>

        <div className="auth-visual__content">
          <span className="auth-visual__kicker">
            <i className="bi bi-broadcast" aria-hidden="true" /> La salle de contrôle du football
          </span>
          <h1>LE FOOTBALL.<br /><em>SOUS CONTRÔLE.</em></h1>
          <p>
            Compétitions, clubs, effectifs et rencontres. Une vision unique,
            précise et professionnelle de votre écosystème footballistique.
          </p>
          <div className="auth-visual__stats">
            <span><strong>{championships.length}</strong> Championnats</span>
            <span><strong>{clubs.length}</strong> Clubs</span>
            <span><strong>{players.length}</strong> Joueurs</span>
            <span><strong>{matches.length}</strong> Matchs</span>
          </div>
        </div>

        <div className="auth-visual__footer">
          <span><span className="live-dot" /> Données de démonstration actives</span>
          <span>Redux · React 18</span>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-mobile-top">
          <Link to="/" aria-label="Football Hub — Accueil">
            <Brand />
          </Link>
          <Link className="auth-back" to="/">
            <i className="bi bi-arrow-left" aria-hidden="true" /> Accueil
          </Link>
        </div>

        <div className="auth-card">
          {(kicker || title || subtitle) && (
            <div className="auth-card__head">
              {kicker && <span className="eyebrow">{kicker}</span>}
              {title && <h2>{title}</h2>}
              {subtitle && <p>{subtitle}</p>}
            </div>
          )}
          {children}
        </div>

        <p className="auth-legal">
          <i className="bi bi-shield-check" aria-hidden="true" /> Démo locale sécurisée —
          aucune donnée n’est envoyée vers un serveur.
        </p>
      </main>
    </div>
  );
}
