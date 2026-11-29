import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import PlayerAvatar from '../../components/PlayerAvatar';
import ClubLogo from '../../components/ClubLogo';
import MatchListItem from '../../components/MatchListItem';
import EmptyState from '../../components/EmptyState';
import EntityNotFound from '../../components/EntityNotFound';
import ConfirmModal from '../../components/ConfirmModal';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectPlayers,
  selectPlayersLoading,
} from '../../redux/selectors';
import { deletePlayer } from '../../redux/actions/playerActions';
import {
  getClubPlayers,
  getMatchesForClub,
  posteClass,
} from '../../utils/football';

export default function PlayerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const players = useSelector(selectPlayers);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const matches = useSelector(selectMatches);
  const loading = useSelector(selectPlayersLoading);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const player = players.find((item) => item.id === id);
  if (!player) {
    return (
      <EntityNotFound
        icon="bi-person-x"
        title="Joueur introuvable"
        message="Ce joueur n’existe pas ou a été retiré de l’effectif."
        backTo="/joueurs"
        backLabel="Retour aux joueurs"
      />
    );
  }

  const club = clubs.find((item) => item.id === player.clubId);
  const league = championships.find((item) => item.id === club?.championnatId);
  const teammates = club
    ? getClubPlayers(players, club.id).filter((item) => item.id !== player.id)
    : [];
  const clubMatches = club ? getMatchesForClub(matches, club.id).slice(0, 5) : [];
  const maxGoals = Math.max(...players.map((item) => Number(item.buts || 0)), 1);
  const maxAssists = Math.max(...players.map((item) => Number(item.passes || 0)), 1);
  const maxMatches = Math.max(...players.map((item) => Number(item.matchsJoues || 0)), 1);
  const goalsPerMatch = player.matchsJoues
    ? (Number(player.buts) / Number(player.matchsJoues)).toFixed(2)
    : '0.00';
  const squadRank = club
    ? [...getClubPlayers(players, club.id)].sort((a, b) => b.buts - a.buts).findIndex((item) => item.id === player.id) + 1
    : 0;

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deletePlayer(player.id));
      navigate('/joueurs', { replace: true });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={`${player.poste} · ${club?.nom || 'Sans club'}`}
        title={player.nom}
        description={`Numéro ${player.numero} · ${player.age} ans · ${player.nationalite}`}
        backTo="/joueurs"
        backLabel="Tous les joueurs"
        actions={
          <>
            <button type="button" className="btn btn-danger-outline" onClick={() => setShowDelete(true)}>
              <i className="bi bi-trash3" aria-hidden="true" /> Supprimer
            </button>
            <Link to={`/joueurs/edit/${player.id}`} className="btn btn-hub">
              <i className="bi bi-pencil" aria-hidden="true" /> Modifier le joueur
            </Link>
          </>
        }
      />

      <section className="metric-strip metric-strip--player">
        <div className="metric-strip__identity">
          <PlayerAvatar player={player} size="md" />
          <span>
            <small>Joueur</small>
            <strong>{player.nom}</strong>
            <em><span className={posteClass(player.poste)}>{player.poste}</span> · #{player.numero}</em>
          </span>
        </div>
        <div><small>Buts</small><strong>{player.buts}</strong></div>
        <div><small>Passes décisives</small><strong>{player.passes}</strong></div>
        <div><small>Matchs joués</small><strong>{player.matchsJoues}</strong></div>
        <div><small>Buts / match</small><strong>{goalsPerMatch}</strong></div>
      </section>

      <div className="detail-grid detail-grid--player">
        <div className="player-main-column">
          <section className="panel performance-panel">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Statistiques</span>
                <h2>Profil de performance</h2>
              </div>
              <span className="panel__badge">
                {squadRank > 0 ? `#${squadRank} buteur du club` : 'Individuel'}
              </span>
            </div>

            <div className="performance-bars">
              <div className="performance-bar">
                <div className="performance-bar__label">
                  <span><i className="bi bi-bullseye" aria-hidden="true" /> Buts marqués</span>
                  <strong>{player.buts}</strong>
                </div>
                <div className="performance-bar__track">
                  <span style={{ width: `${Math.max((Number(player.buts) / maxGoals) * 100, 4)}%` }} />
                </div>
              </div>
              <div className="performance-bar">
                <div className="performance-bar__label">
                  <span><i className="bi bi-magic" aria-hidden="true" /> Passes décisives</span>
                  <strong>{player.passes}</strong>
                </div>
                <div className="performance-bar__track performance-bar__track--blue">
                  <span style={{ width: `${Math.max((Number(player.passes) / maxAssists) * 100, 4)}%` }} />
                </div>
              </div>
              <div className="performance-bar">
                <div className="performance-bar__label">
                  <span><i className="bi bi-activity" aria-hidden="true" /> Matchs joués</span>
                  <strong>{player.matchsJoues}</strong>
                </div>
                <div className="performance-bar__track performance-bar__track--gold">
                  <span style={{ width: `${Math.max((Number(player.matchsJoues) / maxMatches) * 100, 4)}%` }} />
                </div>
              </div>
            </div>

            <div className="performance-grid">
              <div><span>Buts</span><strong>{player.buts}</strong></div>
              <div><span>Passes</span><strong>{player.passes}</strong></div>
              <div><span>Matchs</span><strong>{player.matchsJoues}</strong></div>
              <div><span>Ratio</span><strong>{goalsPerMatch}</strong></div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Identité</span>
                <h2>Informations personnelles</h2>
              </div>
              <i className="bi bi-person-vcard panel__head-icon" aria-hidden="true" />
            </div>
            <ul className="info-list info-list--two-columns">
              <li><span>Nom complet</span><strong>{player.nom}</strong></li>
              <li><span>Âge</span><strong>{player.age} ans</strong></li>
              <li><span>Nationalité</span><strong>{player.nationalite}</strong></li>
              <li><span>Poste</span><strong>{player.poste}</strong></li>
              <li><span>Numéro</span><strong>#{player.numero}</strong></li>
              <li><span>Club actuel</span><strong>{club?.nom || 'Sans club'}</strong></li>
              <li><span>Championnat</span><strong>{league?.nom || '—'}</strong></li>
              <li><span>Saison</span><strong>{league?.saison || '—'}</strong></li>
            </ul>
          </section>
        </div>

        <aside className="player-aside">
          <section className="panel player-club-card">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Club actuel</span>
                <h2>Son vestiaire</h2>
              </div>
            </div>
            {club ? (
              <>
                <Link className="player-club-card__identity" to={`/clubs/${club.id}`}>
                  <ClubLogo club={club} size="lg" />
                  <span>
                    <strong>{club.nom}</strong>
                    <small>{club.ville} · {league?.nom}</small>
                  </span>
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
                <ul className="info-list">
                  <li><span>Effectif</span><strong>{getClubPlayers(players, club.id).length} joueurs</strong></li>
                  <li><span>Classement</span><strong>{squadRank > 0 ? `${squadRank}e buteur` : '—'}</strong></li>
                </ul>
                <Link to={`/clubs/${club.id}`} className="btn btn-soft w-100">Voir la fiche du club</Link>
              </>
            ) : (
              <p className="text-muted small mb-0">Ce joueur n’est rattaché à aucun club.</p>
            )}
          </section>

          <section className="panel teammates-card">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Vestiaire</span>
                <h2>Coéquipiers</h2>
              </div>
              <span className="panel__badge">{teammates.length}</span>
            </div>
            {teammates.length ? (
              <div className="teammate-list">
                {teammates.slice(0, 6).map((teammate) => (
                  <Link to={`/joueurs/${teammate.id}`} key={teammate.id} className="teammate">
                    <PlayerAvatar player={teammate} size="xs" />
                    <span>
                      <strong>{teammate.nom}</strong>
                      <small>{teammate.poste} · #{teammate.numero}</small>
                    </span>
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">Aucun coéquipier enregistré.</p>
            )}
          </section>
        </aside>
      </div>

      <section className="panel detail-matches">
        <div className="panel__head">
          <div>
            <span className="eyebrow">Actualité du club</span>
            <h2>Derniers matchs</h2>
          </div>
          {club && <Link to={`/clubs/${club.id}`} className="panel__link">Voir le club <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
        </div>
        {clubMatches.length ? (
          <div className="match-list">
            {clubMatches.map((match) => (
              <MatchListItem key={match.id} match={match} clubs={clubs} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="bi-calendar-x"
            title="Aucun match récent"
            message="Les rencontres du club apparaîtront ici."
          />
        )}
      </section>

      <ConfirmModal
        open={showDelete}
        title="Supprimer ce joueur ?"
        message={`« ${player.nom} » sera définitivement retiré de l’effectif de ${club?.nom || 'son club'}.`}
        confirmLabel="Supprimer le joueur"
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting || loading}
      />
    </div>
  );
}
