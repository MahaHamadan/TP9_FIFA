import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';
import AlertBanner from '../../components/AlertBanner';
import ConfirmModal from '../../components/ConfirmModal';
import PlayerAvatar from '../../components/PlayerAvatar';
import ClubLogo from '../../components/ClubLogo';
import {
  selectChampionships,
  selectClubs,
  selectPlayers,
  selectPlayersLoading,
} from '../../redux/selectors';
import { deletePlayer } from '../../redux/actions/playerActions';
import { posteClass } from '../../utils/football';

const normalize = (value = '') =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const positions = ['Tous', 'Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

export default function PlayersPage() {
  const dispatch = useDispatch();
  const players = useSelector(selectPlayers);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectPlayersLoading);

  const [search, setSearch] = useState('');
  const [clubFilter, setClubFilter] = useState('all');
  const [posteFilter, setPosteFilter] = useState('Tous');
  const [sortBy, setSortBy] = useState('name');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    return players
      .filter((player) => {
        const club = clubs.find((item) => item.id === player.clubId);
        const matchesQuery =
          !query ||
          [player.nom, player.nationalite, player.poste, club?.nom]
            .filter(Boolean)
            .some((value) => normalize(value).includes(query));
        const matchesClub = clubFilter === 'all' || player.clubId === clubFilter;
        const matchesPoste = posteFilter === 'Tous' || player.poste === posteFilter;
        return matchesQuery && matchesClub && matchesPoste;
      })
      .sort((a, b) => {
        if (sortBy === 'goals') return b.buts - a.buts;
        if (sortBy === 'age') return a.age - b.age;
        if (sortBy === 'number') return a.numero - b.numero;
        return a.nom.localeCompare(b.nom);
      });
  }, [players, clubs, search, clubFilter, posteFilter, sortBy]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await dispatch(deletePlayer(deleteTarget.id));
      setFeedback({ type: 'success', message: `${deleteTarget.nom} a été retiré de l’effectif.` });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setClubFilter('all');
    setPosteFilter('Tous');
    setSortBy('name');
  };

  const filtersActive = search || clubFilter !== 'all' || posteFilter !== 'Tous' || sortBy !== 'name';

  return (
    <div className="management-page">
      <PageHeader
        eyebrow="Effectifs"
        title={<>Les <em>joueurs.</em></>}
        description="Suivez les effectifs, les postes, les numéros et les statistiques individuelles."
        actions={
          <Link to="/joueurs/add" className="btn btn-hub">
            <i className="bi bi-plus-lg" aria-hidden="true" /> Ajouter un joueur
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
              placeholder="Rechercher un joueur, un club, une nationalité…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Rechercher un joueur"
            />
            {search && (
              <button type="button" onClick={() => setSearch('')} aria-label="Effacer la recherche">
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="filters-panel__select">
            <label htmlFor="player-club-filter">Club</label>
            <select
              id="player-club-filter"
              className="form-select"
              value={clubFilter}
              onChange={(event) => setClubFilter(event.target.value)}
            >
              <option value="all">Tous les clubs</option>
              {[...clubs].sort((a, b) => a.nom.localeCompare(b.nom)).map((club) => (
                <option key={club.id} value={club.id}>{club.nom}</option>
              ))}
            </select>
          </div>

          <div className="filters-panel__select">
            <label htmlFor="player-sort">Trier par</label>
            <select
              id="player-sort"
              className="form-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="name">Nom (A → Z)</option>
              <option value="goals">Buts (décroissant)</option>
              <option value="age">Âge (croissant)</option>
              <option value="number">Numéro</option>
            </select>
          </div>
        </div>

        <div className="filters-panel__bottom">
          <div className="poste-filters" role="group" aria-label="Filtrer par poste">
            {positions.map((poste) => (
              <button
                key={poste}
                type="button"
                className={`poste-filter ${posteFilter === poste ? 'is-active' : ''}`}
                onClick={() => setPosteFilter(poste)}
                aria-pressed={posteFilter === poste}
              >
                {poste !== 'Tous' && <span className={posteClass(poste).replace('poste-pill ', '')} />}
                {poste}
              </button>
            ))}
          </div>

          <span className="filters-panel__count">
            <strong>{filtered.length}</strong> joueur{filtered.length > 1 ? 's' : ''} sur {players.length}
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
            icon="bi-people"
            title="Aucun joueur trouvé"
            message={
              players.length
                ? 'Aucun joueur ne correspond à ces filtres. Essayez une autre recherche.'
                : 'Ajoutez le premier joueur d’un club pour constituer un effectif.'
            }
            action={
              players.length && filtersActive
                ? { label: 'Réinitialiser les filtres', onClick: resetFilters }
                : { label: 'Ajouter un joueur', to: '/joueurs/add', icon: 'bi-plus-lg' }
            }
          />
        </div>
      ) : (
        <section className="panel players-table-panel">
          <div className="table-responsive">
            <table className="table hub-table players-table">
              <thead>
                <tr>
                  <th scope="col">Joueur</th>
                  <th scope="col">Club</th>
                  <th scope="col">Poste</th>
                  <th scope="col" className="num">Âge</th>
                  <th scope="col" className="num">N°</th>
                  <th scope="col" className="num">Matchs</th>
                  <th scope="col" className="num">Buts</th>
                  <th scope="col" className="num">Passes</th>
                  <th scope="col" className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((player) => {
                  const club = clubs.find((item) => item.id === player.clubId);
                  const league = championships.find((item) => item.id === club?.championnatId);
                  return (
                    <tr key={player.id}>
                      <td>
                        <Link className="table-player" to={`/joueurs/${player.id}`}>
                          <PlayerAvatar player={player} size="sm" />
                          <span>
                            <strong>{player.nom}</strong>
                            <small>{player.nationalite} · {player.age} ans</small>
                          </span>
                        </Link>
                      </td>
                      <td>
                        {club ? (
                          <Link className="table-club table-club--stack" to={`/clubs/${club.id}`}>
                            <ClubLogo club={club} size="xs" />
                            <span>
                              <strong>{club.nom}</strong>
                              <small>{league?.nom}</small>
                            </span>
                          </Link>
                        ) : (
                          <span className="text-muted">Sans club</span>
                        )}
                      </td>
                      <td><span className={posteClass(player.poste)}>{player.poste}</span></td>
                      <td className="num">{player.age}</td>
                      <td className="num"><span className="shirt-number">{player.numero}</span></td>
                      <td className="num">{player.matchsJoues}</td>
                      <td className="num"><strong className="goal-value">{player.buts}</strong></td>
                      <td className="num">{player.passes}</td>
                      <td>
                        <div className="table-actions">
                          <Link className="icon-btn" to={`/joueurs/${player.id}`} aria-label={`Voir ${player.nom}`} title="Voir">
                            <i className="bi bi-eye" aria-hidden="true" />
                          </Link>
                          <Link className="icon-btn" to={`/joueurs/edit/${player.id}`} aria-label={`Modifier ${player.nom}`} title="Modifier">
                            <i className="bi bi-pencil" aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            onClick={() => setDeleteTarget(player)}
                            aria-label={`Supprimer ${player.nom}`}
                            title="Supprimer"
                            disabled={loading}
                          >
                            <i className="bi bi-trash3" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="panel__foot">
            <span><i className="bi bi-bullseye" aria-hidden="true" /> {players.reduce((sum, player) => sum + Number(player.buts || 0), 0)} buts cumulés</span>
            <span>{filtered.length} joueur{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}</span>
          </div>
        </section>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Supprimer ce joueur ?"
        message={deleteTarget ? `« ${deleteTarget.nom} » sera retiré de l’effectif et de la plateforme. Cette action est irréversible.` : ''}
        confirmLabel="Supprimer le joueur"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </div>
  );
}
