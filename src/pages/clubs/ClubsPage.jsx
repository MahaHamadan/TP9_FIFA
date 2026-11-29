import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';
import ConfirmModal from '../../components/ConfirmModal';
import ClubLogo from '../../components/ClubLogo';
import {
  selectChampionships,
  selectClubs,
  selectClubsLoading,
  selectFavoriteClubIds,
  selectMatches,
  selectPlayers,
} from '../../redux/selectors';
import { deleteClub } from '../../redux/actions/clubActions';
import { toggleFavorite } from '../../redux/actions/authActions';
import {
  getClubPlayers,
  getClubRecord,
  getMatchesForClub,
} from '../../utils/football';

const normalize = (value = '') =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const playerCountOptions = [
  { value: 'all', label: 'Tous les effectifs' },
  { value: 'none', label: 'Aucun joueur' },
  { value: '1-2', label: '1 à 2 joueurs' },
  { value: '3-plus', label: '3 joueurs et plus' },
];

export default function ClubsPage() {
  const dispatch = useDispatch();
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);
  const favoriteClubIds = useSelector(selectFavoriteClubIds);
  const loading = useSelector(selectClubsLoading);

  const [search, setSearch] = useState('');
  const [leagueFilter, setLeagueFilter] = useState('all');
  const [playerFilter, setPlayerFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('name');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    return clubs
      .filter((club) => {
        const roster = getClubPlayers(players, club.id);
        const league = championships.find((item) => item.id === club.championnatId);
        const matchesQuery =
          !query ||
          [club.nom, club.ville, league?.nom]
            .filter(Boolean)
            .some((value) => normalize(value).includes(query));
        const matchesLeague = leagueFilter === 'all' || club.championnatId === leagueFilter;
        const matchesCount =
          playerFilter === 'all' ||
          (playerFilter === 'none' && roster.length === 0) ||
          (playerFilter === '1-2' && roster.length >= 1 && roster.length <= 2) ||
          (playerFilter === '3-plus' && roster.length >= 3);
        const matchesFavorite = !favoritesOnly || favoriteClubIds.includes(club.id);
        return matchesQuery && matchesLeague && matchesCount && matchesFavorite;
      })
      .sort((a, b) => {
        if (sortBy === 'players') {
          return getClubPlayers(players, b.id).length - getClubPlayers(players, a.id).length;
        }
        if (sortBy === 'city') return a.ville.localeCompare(b.ville);
        return a.nom.localeCompare(b.nom);
      });
  }, [clubs, players, championships, search, leagueFilter, playerFilter, favoritesOnly, favoriteClubIds, sortBy]);

  const requestDelete = (club) => {
    const roster = getClubPlayers(players, club.id);
    const linkedMatches = getMatchesForClub(matches, club.id);
    if (roster.length || linkedMatches.length) {
      setFeedback({
        type: 'warning',
        message: `Impossible de supprimer ${club.nom} : ${roster.length} joueur(s) et ${linkedMatches.length} match(s) sont encore liés à ce club.`,
      });
      return;
    }
    setFeedback(null);
    setDeleteTarget(club);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dispatch(deleteClub(deleteTarget.id));
      setFeedback({ type: 'success', message: `${deleteTarget.nom} a été supprimé.` });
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
    setLeagueFilter('all');
    setPlayerFilter('all');
    setFavoritesOnly(false);
    setSortBy('name');
  };

  const filtersActive =
    search || leagueFilter !== 'all' || playerFilter !== 'all' || favoritesOnly || sortBy !== 'name';

  return (
    <div className="management-page">
      <PageHeader
        eyebrow="Organisation sportive"
        title={<>Les <em>clubs.</em></>}
        description="Gérez les clubs affiliés, leurs effectifs et leurs résultats sportifs."
        actions={
          <Link to="/clubs/add" className="btn btn-hub">
            <i className="bi bi-plus-lg" aria-hidden="true" /> Ajouter un club
          </Link>
        }
      />

      {feedback && (
        <AlertBanner type={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.message}
        </AlertBanner>
      )}

      <section className="filters-panel">
        <div className="filters-panel__row">
          <div className="filter-bar__search filters-panel__search">
            <i className="bi bi-search" aria-hidden="true" />
            <input
              type="search"
              className="form-control"
              placeholder="Rechercher un club, une ville…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Rechercher un club"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Effacer la recherche">
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filters-panel__select">
            <label htmlFor="club-league-filter">Championnat</label>
            <select
              id="club-league-filter"
              className="form-select"
              value={leagueFilter}
              onChange={(event) => setLeagueFilter(event.target.value)}
            >
              <option value="all">Tous les championnats</option>
              {championships.map((league) => (
                <option key={league.id} value={league.id}>{league.nom}</option>
              ))}
            </select>
          </div>

          <div className="filters-panel__select">
            <label htmlFor="club-player-filter">Nombre de joueurs</label>
            <select
              id="club-player-filter"
              className="form-select"
              value={playerFilter}
              onChange={(event) => setPlayerFilter(event.target.value)}
            >
              {playerCountOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          <div className="filters-panel__select">
            <label htmlFor="club-sort">Trier par</label>
            <select
              id="club-sort"
              className="form-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="name">Nom (A → Z)</option>
              <option value="players">Effectif (décroissant)</option>
              <option value="city">Ville (A → Z)</option>
            </select>
          </div>
        </div>

        <div className="filters-panel__bottom">
          <button
            type="button"
            className={`favorite-filter ${favoritesOnly ? 'is-active' : ''}`}
            onClick={() => setFavoritesOnly((value) => !value)}
            aria-pressed={favoritesOnly}
          >
            <i className={`bi ${favoritesOnly ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
            Favoris
            <span>{favoriteClubIds.length}</span>
          </button>
          <span className="filters-panel__count">
            <strong>{filtered.length}</strong> club{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
            {filtersActive && ' · filtres actifs'}
          </span>
          {filtersActive && (
            <button type="button" className="reset-filters" onClick={resetFilters}>
              <i className="bi bi-arrow-counterclockwise" aria-hidden="true" /> Réinitialiser
            </button>
          )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="panel">
          <EmptyState
            icon="bi-shield"
            title="Aucun club trouvé"
            message={
              clubs.length
                ? 'Aucun club ne correspond à ces critères. Modifiez la recherche ou les filtres.'
                : 'Ajoutez le premier club de votre fédération pour construire les effectifs.'
            }
            action={
              clubs.length && filtersActive
                ? { label: 'Réinitialiser les filtres', onClick: resetFilters }
                : { label: 'Ajouter un club', to: '/clubs/add', icon: 'bi-plus-lg' }
            }
          />
        </div>
      ) : (
        <div className="club-grid">
          {filtered.map((club) => {
            const league = championships.find((item) => item.id === club.championnatId);
            const roster = getClubPlayers(players, club.id);
            const record = getClubRecord(matches, club.id);
            const isFavorite = favoriteClubIds.includes(club.id);
            const clubMatches = getMatchesForClub(matches, club.id);

            return (
              <article className="club-card" key={club.id}>
                <div className="club-card__top">
                  <ClubLogo club={club} size="lg" />
                  <button
                    type="button"
                    className={`favorite-toggle ${isFavorite ? 'is-active' : ''}`}
                    onClick={() => dispatch(toggleFavorite(club.id))}
                    aria-label={isFavorite ? `Retirer ${club.nom} des favoris` : `Ajouter ${club.nom} aux favoris`}
                    aria-pressed={isFavorite}
                    title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  >
                    <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
                  </button>
                  <span className="club-card__league">{league?.nom || 'Sans championnat'}</span>
                </div>

                <div className="club-card__body">
                  <h2><Link to={`/clubs/${club.id}`}>{club.nom}</Link></h2>
                  <p className="club-card__city"><i className="bi bi-geo-alt" aria-hidden="true" /> {club.ville}</p>

                  <div className="club-card__stats">
                    <span>
                      <strong>{roster.length}</strong>
                      <small>Joueurs</small>
                    </span>
                    <span>
                      <strong>{clubMatches.length}</strong>
                      <small>Matchs</small>
                    </span>
                    <span>
                      <strong>{record.wins}</strong>
                      <small>Victoires</small>
                    </span>
                  </div>

                  <div className="club-card__roster">
                    {roster.length ? (
                      <>
                        <span className="mini-avatar-stack" aria-hidden="true">
                          {roster.slice(0, 3).map((player) => (
                            <span key={player.id}>{player.nom.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                          ))}
                        </span>
                        <small>{roster.slice(0, 2).map((player) => player.nom.split(' ')[0]).join(', ')}{roster.length > 2 ? ` +${roster.length - 2}` : ''}</small>
                      </>
                    ) : (
                      <small className="text-muted">Effectif à constituer</small>
                    )}
                  </div>
                </div>

                <div className="club-card__actions">
                  <Link to={`/clubs/${club.id}`} className="btn btn-soft">
                    <i className="bi bi-eye" aria-hidden="true" /> Voir le club
                  </Link>
                  <Link to={`/clubs/edit/${club.id}`} className="icon-btn" aria-label={`Modifier ${club.nom}`} title="Modifier">
                    <i className="bi bi-pencil" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => requestDelete(club)}
                    aria-label={`Supprimer ${club.nom}`}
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
        title="Supprimer ce club ?"
        message={deleteTarget ? `« ${deleteTarget.nom} » sera définitivement supprimé. Les clubs ayant des joueurs ou des matchs ne peuvent pas être supprimés.` : ''}
        confirmLabel="Supprimer le club"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}
