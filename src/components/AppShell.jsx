import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Brand from './Brand';
import { logoutUser } from '../redux/actions/authActions';
import {
  selectChampionships,
  selectChampionshipsLoading,
  selectClubs,
  selectClubsLoading,
  selectCurrentUser,
  selectMatches,
  selectMatchesLoading,
  selectPlayers,
  selectPlayersLoading,
} from '../redux/selectors';
import { getInitials } from '../utils/football';

const ROUTE_LABELS = [
  { prefix: '/dashboard', label: 'Tableau de bord' },
  { prefix: '/championnats/add', label: 'Nouveau championnat' },
  { prefix: '/championnats/edit', label: 'Modifier un championnat' },
  { prefix: '/championnats', label: 'Championnats' },
  { prefix: '/clubs/add', label: 'Nouveau club' },
  { prefix: '/clubs/edit', label: 'Modifier un club' },
  { prefix: '/clubs', label: 'Clubs' },
  { prefix: '/joueurs/add', label: 'Nouveau joueur' },
  { prefix: '/joueurs/edit', label: 'Modifier un joueur' },
  { prefix: '/joueurs', label: 'Joueurs' },
  { prefix: '/matches/add', label: 'Planifier un match' },
  { prefix: '/matches/edit', label: 'Modifier un match' },
  { prefix: '/matches', label: 'Matchs' },
];

export default function AppShell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector(selectCurrentUser);
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);
  const leaguesLoading = useSelector(selectChampionshipsLoading);
  const clubsLoading = useSelector(selectClubsLoading);
  const playersLoading = useSelector(selectPlayersLoading);
  const matchesLoading = useSelector(selectMatchesLoading);
  const syncing = leaguesLoading || clubsLoading || playersLoading || matchesLoading;
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const currentLabel =
    ROUTE_LABELS.find((item) => location.pathname.startsWith(item.prefix))?.label || 'Administration';

  const navItems = [
    { to: '/dashboard', label: 'Tableau de bord', icon: 'bi-grid-1x2-fill', count: null, end: true },
    { to: '/championnats', label: 'Championnats', icon: 'bi-trophy-fill', count: championships.length },
    { to: '/clubs', label: 'Clubs', icon: 'bi-shield-fill', count: clubs.length },
    { to: '/joueurs', label: 'Joueurs', icon: 'bi-people-fill', count: players.length },
    { to: '/matches', label: 'Matchs', icon: 'bi-calendar3', count: matches.length },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    await dispatch(logoutUser());
    navigate('/', { replace: true });
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Fermer le menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`} id="app-sidebar">
        <div className="sidebar__top">
          <Link to="/dashboard" className="sidebar__brand" aria-label="Football Hub — Tableau de bord">
            <Brand light />
          </Link>
          <button
            type="button"
            className="sidebar__close d-lg-none"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <div className="sidebar__season">
          <span className="live-dot" aria-hidden="true" />
          <span>
            Saison active
            <strong>{championships[0]?.saison || '2026/2027'}</strong>
          </span>
          <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
        </div>

        <nav className="sidebar__nav" aria-label="Navigation principale">
          <span className="sidebar__group-label">Pilotage</span>
          {navItems.slice(0, 2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
              {item.count !== null && <em>{item.count}</em>}
            </NavLink>
          ))}

          <span className="sidebar__group-label">Gestion sportive</span>
          {navItems.slice(2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar__link ${isActive ? 'is-active' : ''}`}
            >
              <i className={`bi ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
              {item.count !== null && <em>{item.count}</em>}
            </NavLink>
          ))}

          <span className="sidebar__group-label">Raccourcis</span>
          <Link to="/matches/add" className="sidebar__link sidebar__link--accent">
            <i className="bi bi-plus-circle" aria-hidden="true" />
            <span>Planifier un match</span>
          </Link>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <span className="user-avatar">{getInitials(currentUser?.nom || 'Admin')}</span>
            <span className="sidebar__user-copy">
              <strong>{currentUser?.nom}</strong>
              <small>{currentUser?.role}</small>
            </span>
            <button
              type="button"
              className="sidebar__logout"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="sidebar__logout-full" onClick={handleLogout} disabled={loggingOut}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            <span>{loggingOut ? 'Déconnexion…' : 'Se déconnecter'}</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
          <p className="sidebar__copyright">Football Hub © {new Date().getFullYear()}</p>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__left">
            <button
              type="button"
              className="topbar__menu d-lg-none"
              onClick={() => setSidebarOpen(true)}
              aria-label="Ouvrir le menu"
              aria-controls="app-sidebar"
              aria-expanded={sidebarOpen}
            >
              <i className="bi bi-list" aria-hidden="true" />
            </button>
            <div className="breadcrumb-hub">
              <span>Administration</span>
              <i className="bi bi-slash" aria-hidden="true" />
              <strong>{currentLabel}</strong>
            </div>
          </div>

          <div className="topbar__right">
            <Link to="/matches/add" className="topbar__action">
              <i className="bi bi-plus-lg" aria-hidden="true" />
              <span>Planifier un match</span>
            </Link>
            <span className="topbar__date">
              <i className="bi bi-calendar4-week" aria-hidden="true" />
              <span>
                {new Intl.DateTimeFormat('fr-FR', {
                  weekday: 'short',
                  day: '2-digit',
                  month: 'short',
                }).format(new Date())}
              </span>
            </span>
            <div className="topbar__profile">
              <span className="user-avatar user-avatar--sm">
                {getInitials(currentUser?.nom || 'Admin')}
              </span>
              <span>
                <strong>{currentUser?.nom?.split(' ')[0]}</strong>
                <small>{currentUser?.role}</small>
              </span>
            </div>
          </div>
          {syncing && (
            <span className="topbar__loading" role="progressbar" aria-label="Synchronisation des données Redux">
              <span />
            </span>
          )}
        </header>

        <main className="app-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>Football Hub — Plateforme de gestion</span>
          <span>Données de démonstration stockées dans Redux</span>
        </footer>
      </div>
    </div>
  );
}
