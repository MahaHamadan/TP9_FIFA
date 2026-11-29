import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';
import ConfirmModal from '../../components/ConfirmModal';
import { deleteChampionship } from '../../redux/actions/leagueActions';
import {
  selectChampionships,
  selectChampionshipsLoading,
  selectClubs,
  selectMatches,
  selectPlayers,
} from '../../redux/selectors';
import {
  getClubsByChampionship,
  getMatchesByChampionship,
  getStandings,
} from '../../utils/football';

const countryCode = {
  Maroc: 'MA',
  France: 'FR',
  Espagne: 'ES',
  Angleterre: 'EN',
};

export default function ChampionshipsPage() {
  const dispatch = useDispatch();
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);
  const loading = useSelector(selectChampionshipsLoading);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const countries = useMemo(
    () => [...new Set(championships.map((league) => league.pays))].sort(),
    [championships],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return championships.filter((league) => {
      const matchesQuery =
        !query ||
        [league.nom, league.pays, league.saison].some((value) =>
          value.toLowerCase().includes(query),
        );
      const matchesCountry = country === 'all' || league.pays === country;
      return matchesQuery && matchesCountry;
    });
  }, [championships, search, country]);

  const requestDelete = (league) => {
    const linkedClubs = getClubsByChampionship(clubs, league.id);
    const linkedMatches = getMatchesByChampionship(matches, clubs, league.id);

    if (linkedClubs.length > 0 || linkedMatches.length > 0) {
      setFeedback({
        type: 'warning',
        message: `Impossible de supprimer « ${league.nom} » : ${linkedClubs.length} club(s) et ${linkedMatches.length} match(s) y sont encore associés. Réaffectez d’abord ces éléments.`,
      });
      return;
    }

    setFeedback(null);
    setDeleteTarget(league);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dispatch(deleteChampionship(deleteTarget.id));
      setFeedback({
        type: 'success',
        message: `Le championnat « ${deleteTarget.nom} » a été supprimé.`,
      });
      setDeleteTarget(null);
    } catch (error) {
      setFeedback({ type: 'warning', message: error.message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCountry('all');
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow="Compétitions"
        title={<>Les <em>championnats.</em></>}
        description="Organisez les compétitions de la fédération, leur pays et leur saison sportive."
        actions={
          <Link to="/championnats/add" className="btn btn-hub">
            <i className="bi bi-plus-lg" aria-hidden="true" /> Nouveau championnat
          </Link>
        }
      />

      {feedback && (
        <AlertBanner type={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      <section className="filter-bar">
        <div className="filter-bar__search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            className="form-control"
            placeholder="Rechercher un championnat, un pays, une saison…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Rechercher un championnat"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Effacer la recherche">
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="filter-bar__select">
          <i className="bi bi-globe2" aria-hidden="true" />
          <select
            className="form-select"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            aria-label="Filtrer par pays"
          >
            <option value="all">Tous les pays</option>
            {countries.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <span className="filter-bar__count">
          <strong>{filtered.length}</strong> / {championships.length} compétitions
        </span>
      </section>

      {filtered.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon="bi-trophy"
            title={championships.length ? 'Aucune compétition trouvée' : 'Aucun championnat'}
            message={
              championships.length
                ? 'Aucun championnat ne correspond à ces filtres. Essayez une autre recherche.'
                : 'Créez votre première compétition pour commencer à organiser la saison.'
            }
            action={
              championships.length
                ? { label: 'Réinitialiser les filtres', onClick: resetFilters }
                : { label: 'Créer un championnat', to: '/championnats/add', icon: 'bi-plus-lg' }
            }
          />
        </div>
      ) : (
        <div className="league-tile-grid">
          {filtered.map((league, index) => {
            const leagueClubs = getClubsByChampionship(clubs, league.id);
            const leagueMatches = getMatchesByChampionship(matches, clubs, league.id);
            const leaguePlayers = players.filter((player) =>
              leagueClubs.some((club) => club.id === player.clubId),
            );
            const hasResults = leagueMatches.some((match) => match.statut === 'Finished');
            const leader = hasResults ? getStandings(clubs, matches, league.id)[0] : null;

            return (
              <article className="league-tile" key={league.id}>
                <div className="league-tile__banner">
                  <span className="league-tile__icon"><i className="bi bi-trophy-fill" aria-hidden="true" /></span>
                  <span className="league-tile__number">{String(index + 1).padStart(2, '0')}</span>
                  <span className="league-tile__country">
                    <span>{countryCode[league.pays] || league.pays.slice(0, 2).toUpperCase()}</span>
                    {league.pays}
                  </span>
                </div>

                <div className="league-tile__body">
                  <div className="league-tile__title-row">
                    <div>
                      <span className="league-tile__season">Saison {league.saison}</span>
                      <h2><Link to={`/championnats/${league.id}`}>{league.nom}</Link></h2>
                    </div>
                    <span className="status-live"><span className="live-dot" /> Active</span>
                  </div>

                  <div className="league-tile__stats">
                    <span><strong>{leagueClubs.length}</strong> Clubs</span>
                    <span><strong>{leaguePlayers.length}</strong> Joueurs</span>
                    <span><strong>{leagueMatches.length}</strong> Matchs</span>
                  </div>

                  <div className="league-tile__leader">
                    <span><i className="bi bi-crown" aria-hidden="true" /> Leader</span>
                    {leader ? (
                      <span className="league-tile__leader-name">
                        <img src={leader.logo} alt="" aria-hidden="true" /> {leader.nom}
                        <em>{leader.points} pts</em>
                      </span>
                    ) : (
                      <em>Aucun match joué</em>
                    )}
                  </div>
                </div>

                <div className="league-tile__actions">
                  <Link to={`/championnats/${league.id}`} className="btn btn-soft">
                    <i className="bi bi-eye" aria-hidden="true" /> Voir
                  </Link>
                  <Link to={`/championnats/edit/${league.id}`} className="icon-btn" aria-label={`Modifier ${league.nom}`} title="Modifier">
                    <i className="bi bi-pencil" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => requestDelete(league)}
                    aria-label={`Supprimer ${league.nom}`}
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

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer ce championnat ?"
        message={deleteTarget ? `« ${deleteTarget.nom} » sera définitivement retiré de la plateforme. Cette action est irréversible.` : ''}
        confirmLabel="Supprimer le championnat"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}
