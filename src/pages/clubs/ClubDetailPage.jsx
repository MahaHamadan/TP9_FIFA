import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import ClubLogo from '../../components/ClubLogo';
import PlayerAvatar from '../../components/PlayerAvatar';
import MatchListItem from '../../components/MatchListItem';
import MatchStatusBadge from '../../components/MatchStatusBadge';
import EmptyState from '../../components/EmptyState';
import EntityNotFound from '../../components/EntityNotFound';
import {
  selectChampionships,
  selectClubs,
  selectFavoriteClubIds,
  selectMatches,
  selectPlayers,
} from '../../redux/selectors';
import { toggleFavorite } from '../../redux/actions/authActions';
import {
  formatLongDate,
  getClubPlayers,
  getClubRecord,
  getMatchesForClub,
  getNextMatchForClub,
  getStandings,
} from '../../utils/football';

export default function ClubDetailPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);
  const favoriteClubIds = useSelector(selectFavoriteClubIds);

  const club = clubs.find((item) => item.id === id);
  if (!club) {
    return (
      <EntityNotFound
        icon="bi-shield"
        title="Club introuvable"
        message="Ce club n’existe pas ou a été retiré du championnat."
        backTo="/clubs"
        backLabel="Retour aux clubs"
      />
    );
  }

  const league = championships.find((item) => item.id === club.championnatId);
  const roster = getClubPlayers(players, club.id);
  const clubMatches = getMatchesForClub(matches, club.id);
  const record = getClubRecord(matches, club.id);
  const nextMatch = getNextMatchForClub(matches, club.id);
  const nextA = clubs.find((item) => item.id === nextMatch?.equipe1Id);
  const nextB = clubs.find((item) => item.id === nextMatch?.equipe2Id);
  const topScorer = [...roster].sort((a, b) => b.buts - a.buts)[0];
  const isFavorite = favoriteClubIds.includes(club.id);
  const standings = getStandings(clubs, matches, club.championnatId);
  const standing = standings.find((row) => row.clubId === club.id);
  const totalGoals = roster.reduce((sum, player) => sum + Number(player.buts || 0), 0);

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={`${league?.nom || 'Club'} · ${league?.saison || 'Saison en cours'}`}
        title={club.nom}
        description={`${club.ville} · Club affilié à ${league?.nom || 'aucun championnat'}`}
        backTo="/clubs"
        backLabel="Tous les clubs"
        actions={
          <>
            <button
              type="button"
              className={`btn ${isFavorite ? 'btn-favorite-active' : 'btn-ghost'}`}
              onClick={() => dispatch(toggleFavorite(club.id))}
              aria-pressed={isFavorite}
            >
              <i className={`bi ${isFavorite ? 'bi-heart-fill' : 'bi-heart'}`} aria-hidden="true" />
              {isFavorite ? 'Dans les favoris' : 'Ajouter aux favoris'}
            </button>
            <Link to={`/clubs/edit/${club.id}`} className="btn btn-hub">
              <i className="bi bi-pencil" aria-hidden="true" /> Modifier le club
            </Link>
          </>
        }
      />

      <section className="metric-strip metric-strip--club">
        <div className="metric-strip__identity">
          <ClubLogo club={club} size="md" />
          <span>
            <small>Club</small>
            <strong>{club.nom}</strong>
            <em><i className="bi bi-geo-alt" aria-hidden="true" /> {club.ville}</em>
          </span>
        </div>
        <div><small>Effectif</small><strong>{roster.length}</strong></div>
        <div><small>Matchs joués</small><strong>{record.wins + record.draws + record.losses}</strong></div>
        <div><small>Victoires</small><strong>{record.wins}</strong></div>
        <div><small>Classement</small><strong>{standing ? `${standing.rang}e` : '—'}</strong></div>
      </section>

      <div className="detail-grid detail-grid--club">
        <section className="panel panel--table roster-panel">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Vestiaire</span>
              <h2>Effectif professionnel</h2>
            </div>
            <Link to={`/joueurs/add?clubId=${club.id}`} className="btn btn-sm btn-soft">
              <i className="bi bi-person-plus" aria-hidden="true" /> Ajouter un joueur
            </Link>
          </div>

          {roster.length ? (
            <div className="table-responsive">
              <table className="table hub-table roster-table">
                <thead>
                  <tr>
                    <th scope="col">Joueur</th>
                    <th scope="col">Poste</th>
                    <th scope="col" className="num">Âge</th>
                    <th scope="col" className="num">N°</th>
                    <th scope="col" className="num">Buts</th>
                    <th scope="col" className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {roster.map((player) => (
                    <tr key={player.id}>
                      <td>
                        <Link className="table-player" to={`/joueurs/${player.id}`}>
                          <PlayerAvatar player={player} size="sm" />
                          <span>
                            <strong>{player.nom}</strong>
                            <small>{player.nationalite}</small>
                          </span>
                        </Link>
                      </td>
                      <td><span className="poste-pill">{player.poste}</span></td>
                      <td className="num">{player.age}</td>
                      <td className="num"><span className="shirt-number">{player.numero}</span></td>
                      <td className="num"><strong>{player.buts}</strong></td>
                      <td>
                        <div className="table-actions">
                          <Link className="icon-btn" to={`/joueurs/${player.id}`} aria-label={`Voir ${player.nom}`}>
                            <i className="bi bi-eye" aria-hidden="true" />
                          </Link>
                          <Link className="icon-btn" to={`/joueurs/edit/${player.id}`} aria-label={`Modifier ${player.nom}`}>
                            <i className="bi bi-pencil" aria-hidden="true" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon="bi-people"
              title="Effectif vide"
              message="Ajoutez les joueurs qui composent ce club."
              action={{
                label: 'Ajouter un joueur',
                to: `/joueurs/add?clubId=${club.id}`,
                icon: 'bi-person-plus',
              }}
            />
          )}

          <div className="panel__foot">
            <span><i className="bi bi-bullseye" aria-hidden="true" /> {totalGoals} buts inscrits par l’effectif</span>
            <span>{roster.length} joueur{roster.length > 1 ? 's' : ''} enregistré{roster.length > 1 ? 's' : ''}</span>
          </div>
        </section>

        <aside className="club-aside">
          <section className="panel club-info-card">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Identité</span>
                <h2>Fiche du club</h2>
              </div>
              <i className="bi bi-shield-fill panel__head-icon" aria-hidden="true" />
            </div>
            <ul className="info-list">
              <li><span>Championnat</span><strong>{league?.nom || 'Non affilié'}</strong></li>
              <li><span>Ville</span><strong>{club.ville}</strong></li>
              <li><span>Saison</span><strong>{league?.saison || '—'}</strong></li>
              <li><span>Bilan</span><strong>{record.wins}V · {record.draws}N · {record.losses}D</strong></li>
              <li><span>Buts pour / contre</span><strong>{record.scored} / {record.conceded}</strong></li>
            </ul>
            {league && (
              <Link className="btn btn-soft w-100" to={`/championnats/${league.id}`}>
                Voir le championnat <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            )}
          </section>

          <section className="panel club-top-scorer">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Contribution</span>
                <h2>Meilleur buteur</h2>
              </div>
            </div>
            {topScorer ? (
              <Link to={`/joueurs/${topScorer.id}`} className="league-scorer">
                <PlayerAvatar player={topScorer} size="md" />
                <span>
                  <strong>{topScorer.nom}</strong>
                  <small>{topScorer.poste}</small>
                </span>
                <em>{topScorer.buts}<small>buts</small></em>
              </Link>
            ) : (
              <p className="text-muted small mb-0">Aucun joueur dans l’effectif.</p>
            )}
          </section>

          <section className="panel club-next">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Agenda</span>
                <h2>Prochain match</h2>
              </div>
            </div>
            {nextMatch ? (
              <>
                <div className="club-next__teams">
                  <span><ClubLogo club={nextA} size="xs" /> {nextA?.nom}</span>
                  <em>VS</em>
                  <span><ClubLogo club={nextB} size="xs" /> {nextB?.nom}</span>
                </div>
                <p className="club-next__date"><i className="bi bi-calendar3" aria-hidden="true" /> {formatLongDate(nextMatch.date)}</p>
                <p className="club-next__date"><i className="bi bi-geo-alt" aria-hidden="true" /> {nextMatch.stade}</p>
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <MatchStatusBadge statut={nextMatch.statut} />
                  <Link to={`/matches/${nextMatch.id}`} className="panel__link">Ouvrir <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                </div>
              </>
            ) : (
              <p className="text-muted small mb-0">Aucune rencontre programmée.</p>
            )}
          </section>
        </aside>
      </div>

      <section className="panel detail-matches">
        <div className="panel__head">
          <div>
            <span className="eyebrow">Historique</span>
            <h2>Les matchs du club</h2>
          </div>
          <Link to="/matches" className="panel__link">Tous les matchs <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>
        {clubMatches.length ? (
          <div className="match-list">
            {clubMatches.slice(0, 7).map((match) => (
              <MatchListItem key={match.id} match={match} clubs={clubs} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="bi-calendar-x"
            title="Aucun match"
            message="Ce club n’a encore disputé aucune rencontre."
            action={{ label: 'Planifier un match', to: '/matches/add', icon: 'bi-plus-lg' }}
          />
        )}
      </section>
    </div>
  );
}
