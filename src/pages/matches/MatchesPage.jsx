import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';
import ConfirmModal from '../../components/ConfirmModal';
import ClubLogo from '../../components/ClubLogo';
import MatchStatusBadge from '../../components/MatchStatusBadge';
import MatchCalendar from '../../components/MatchCalendar';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectMatchesLoading,
} from '../../redux/selectors';
import { deleteMatch } from '../../redux/actions/matchActions';
import {
  formatShortDay,
  getClubsByChampionship,
  sortMatchesByDate,
} from '../../utils/football';

const normalize = (value = '') =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const statusTabs = [
  { value: 'all', label: 'Tous' },
  { value: 'Scheduled', label: 'À venir' },
  { value: 'Finished', label: 'Terminés' },
];

export default function MatchesPage() {
  const dispatch = useDispatch();
  const matches = useSelector(selectMatches);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectMatchesLoading);

  const [search, setSearch] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [clubFilter, setClubFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    const eligibleIds =
      leagueFilter === 'all'
        ? null
        : new Set(getClubsByChampionship(clubs, leagueFilter).map((club) => club.id));

    const result = matches.filter((match) => {
      const clubA = clubs.find((club) => club.id === match.equipe1Id);
      const clubB = clubs.find((club) => club.id === match.equipe2Id);
      const matchesQuery =
        !query ||
        [clubA?.nom, clubB?.nom, match.stade]
          .filter(Boolean)
          .some((value) => normalize(value).includes(query));
      const matchesLeague = !eligibleIds || (eligibleIds.has(match.equipe1Id) && eligibleIds.has(match.equipe2Id));
      const matchesClub =
        clubFilter === 'all' ||
        match.equipe1Id === clubFilter ||
        match.equipe2Id === clubFilter;
      const matchesStatus = statusFilter === 'all' || match.statut === statusFilter;
      return matchesQuery && matchesLeague && matchesClub && matchesStatus;
    });

    if (statusFilter === 'Scheduled') return sortMatchesByDate(result);
    if (statusFilter === 'Finished') return sortMatchesByDate(result, 'desc');
    return [
      ...sortMatchesByDate(result.filter((match) => match.statut === 'Scheduled')),
      ...sortMatchesByDate(result.filter((match) => match.statut === 'Finished'), 'desc'),
    ];
  }, [matches, clubs, search, leagueFilter, clubFilter, statusFilter]);

  const totalGoals = matches
    .filter((match) => match.statut === 'Finished')
    .reduce((sum, match) => sum + Number(match.scoreEquipe1 || 0) + Number(match.scoreEquipe2 || 0), 0);
  const scheduledCount = matches.filter((match) => match.statut === 'Scheduled').length;
  const finishedCount = matches.length - scheduledCount;

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dispatch(deleteMatch(deleteTarget.id));
      setFeedback({ type: 'success', message: 'Le match a été supprimé du calendrier.' });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setLeagueFilter('all');
    setClubFilter('all');
    setStatusFilter('all');
  };

  const filtersActive =
    search || leagueFilter !== 'all' || clubFilter !== 'all' || statusFilter !== 'all';

  return (
    <div className="management-page">
      <PageHeader
        eyebrow="Compétition"
        title={<>Les <em>matchs.</em></>}
        description="Programmez les rencontres, tenez le calendrier et saisissez les résultats."
        actions={
          <Link to="/matches/add" className="btn btn-hub">
            <i className="bi bi-plus-lg" aria-hidden="true" /> Planifier un match
          </Link>
        }
      />

      {feedback && (
        <AlertBanner type={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      <section className="match-summary">
        <div><span className="match-summary__icon"><i className="bi bi-calendar3" aria-hidden="true" /></span><p><small>Total</small><strong>{matches.length}</strong></p></div>
        <div><span className="match-summary__icon match-summary__icon--lime"><i className="bi bi-clock-history" aria-hidden="true" /></span><p><small>Programmés</small><strong>{scheduledCount}</strong></p></div>
        <div><span className="match-summary__icon match-summary__icon--gold"><i className="bi bi-check2-all" aria-hidden="true" /></span><p><small>Terminés</small><strong>{finishedCount}</strong></p></div>
        <div><span className="match-summary__icon match-summary__icon--slate"><i className="bi bi-dribbble" aria-hidden="true" /></span><p><small>Buts marqués</small><strong>{totalGoals}</strong></p></div>
      </section>

      <section className="filters-panel matches-filters">
        <div className="filters-panel__row">
          <div className="filter-bar__search filters-panel__search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              className="form-control"
              placeholder="Rechercher un club ou un stade…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Rechercher un match"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Effacer la recherche">
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filters-panel__select">
            <label htmlFor="match-league-filter">Championnat</label>
            <select
              id="match-league-filter"
              className="form-select"
              value={leagueFilter}
              onChange={(event) => {
                setLeagueFilter(event.target.value);
                setClubFilter('all');
              }}
            >
              <option value="all">Tous les championnats</option>
              {championships.map((league) => (
                <option key={league.id} value={league.id}>{league.nom}</option>
              ))}
            </select>
          </div>

          <div className="filters-panel__select">
            <label htmlFor="match-club-filter">Club</label>
            <select
              id="match-club-filter"
              className="form-select"
              value={clubFilter}
              onChange={(event) => setClubFilter(event.target.value)}
            >
              <option value="all">Tous les clubs</option>
              {(leagueFilter === 'all' ? clubs : getClubsByChampionship(clubs, leagueFilter))
                .slice()
                .sort((a, b) => a.nom.localeCompare(b.nom))
                .map((club) => (
                  <option key={club.id} value={club.id}>{club.nom}</option>
                ))}
            </select>
          </div>
        </div>

        <div className="filters-panel__bottom">
          <div className="status-tabs" role="group" aria-label="Filtrer par statut">
            {statusTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                className={`status-tab ${statusFilter === tab.value ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(tab.value)}
                aria-pressed={statusFilter === tab.value}
              >
                {tab.label}
                <span>
                  {tab.value === 'all'
                    ? matches.length
                    : matches.filter((match) => match.statut === tab.value).length}
                </span>
              </button>
            ))}
          </div>
          <span className="filters-panel__count">
            <strong>{filtered.length}</strong> match{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
          </span>
          {filtersActive && (
            <button type="button" className="reset-filters" onClick={resetFilters}>
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true" /> Réinitialiser
            </button>
          )}
        </div>
      </section>

      <div className="matches-layout">
        <section className="matches-main">
          {filtered.length === 0 ? (
            <div className="panel">
              <EmptyState
                icon="bi-calendar-x"
                title="Aucun match trouvé"
                message={
                  matches.length
                    ? 'Aucune rencontre ne correspond à ces filtres.'
                    : 'Planifiez la première rencontre de la saison.'
                }
                action={
                  matches.length && filtersActive
                    ? { label: 'Réinitialiser les filtres', onClick: resetFilters }
                    : { label: 'Planifier un match', to: '/matches/add', icon: 'bi-plus-lg' }
                }
              />
            </div>
          ) : (
            <div className="match-manager-list">
              {filtered.map((match) => {
                const clubA = clubs.find((club) => club.id === match.equipe1Id);
                const clubB = clubs.find((club) => club.id === match.equipe2Id);
                const league = championships.find((item) => item.id === clubA?.championnatId);
                const day = formatShortDay(match.date);
                const isFinished = match.statut === 'Finished';
                return (
                  <article className={`match-manager-row ${isFinished ? 'is-finished' : ''}`} key={match.id}>
                    <div className="match-manager-row__date">
                      <small>{day.weekday}</small>
                      <strong>{day.day}</strong>
                      <small>{day.month}</small>
                    </div>

                    <div className="match-manager-row__competition">
                      <span>{league?.nom || 'Match'}</span>
                      <small><i className="bi bi-geo-alt" aria-hidden="true" /> {match.stade}</small>
                    </div>

                    <div className="match-manager-row__teams">
                      <Link to={`/clubs/${clubA?.id}`}>
                        <ClubLogo club={clubA} size="xs" />
                        <span>{clubA?.nom}</span>
                      </Link>
                      <Link to={`/clubs/${clubB?.id}`}>
                        <ClubLogo club={clubB} size="xs" />
                        <span>{clubB?.nom}</span>
                      </Link>
                    </div>

                    <div className="match-manager-row__score">
                      {isFinished ? (
                        <strong>{match.scoreEquipe1} <em>—</em> {match.scoreEquipe2}</strong>
                      ) : (
                        <span className="vs-pill">VS</span>
                      )}
                      <MatchStatusBadge statut={match.statut} />
                    </div>

                    <div className="match-manager-row__actions">
                      <Link to={`/matches/${match.id}`} className="icon-btn" aria-label="Voir le match" title="Voir">
                        <i className="bi bi-eye" aria-hidden="true" />
                      </Link>
                      <Link to={`/matches/edit/${match.id}`} className="icon-btn" aria-label="Modifier le match" title="Modifier">
                        <i className="bi bi-pencil" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => setDeleteTarget(match)}
                        aria-label="Supprimer le match"
                        title="Supprimer"
                        disabled={loading}
                      >
                        <i className="bi bi-trash3" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="matches-aside">
          <MatchCalendar matches={filtered} clubs={clubs} />
          <div className="calendar-note">
            <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
            <p><strong>Gestion des scores</strong><span>Ouvrez un match pour saisir ou mettre à jour son résultat.</span></p>
          </div>
        </aside>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer ce match ?"
        message="Cette rencontre sera définitivement retirée du calendrier. Cette action est irréversible."
        confirmLabel="Supprimer le match"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}
