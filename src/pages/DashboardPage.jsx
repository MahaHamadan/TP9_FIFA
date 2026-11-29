import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StandingsTable from '../components/StandingsTable';
import TopScorers from '../components/TopScorers';
import ClubLogo from '../components/ClubLogo';
import MatchStatusBadge from '../components/MatchStatusBadge';
import {
  selectChampionships,
  selectClubs,
  selectCurrentUser,
  selectFavoriteClubIds,
  selectMatches,
  selectPlayers,
} from '../redux/selectors';
import { toggleFavorite } from '../redux/actions/authActions';
import {
  formatLongDate,
  formatShortDay,
  getFinishedMatches,
  getMatchesByChampionship,
  getStandings,
  getUpcomingMatches,
  todayLabel,
} from '../utils/football';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const favoriteClubIds = useSelector(selectFavoriteClubIds);
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);
  const [selectedLeagueId, setSelectedLeagueId] = useState(championships[0]?.id || '');

  const selectedLeague =
    championships.find((league) => league.id === selectedLeagueId) || championships[0];
  const standings = useMemo(
    () => getStandings(clubs, matches, selectedLeague?.id),
    [clubs, matches, selectedLeague?.id],
  );
  const leagueMatches = useMemo(
    () => getMatchesByChampionship(matches, clubs, selectedLeague?.id),
    [matches, clubs, selectedLeague?.id],
  );

  const upcoming = getUpcomingMatches(matches);
  const recent = getFinishedMatches(matches).slice(0, 4);
  const nextMatch = upcoming[0];
  const nextClubA = clubs.find((club) => club.id === nextMatch?.equipe1Id);
  const nextClubB = clubs.find((club) => club.id === nextMatch?.equipe2Id);
  const nextLeague = championships.find((league) => league.id === nextClubA?.championnatId);
  const favoriteClubs = clubs.filter((club) => favoriteClubIds.includes(club.id));
  const recentCount = matches.length - upcoming.length;
  const firstname = currentUser?.nom?.split(' ')[0] || 'Administrateur';
  const countries = new Set(championships.map((league) => league.pays)).size;

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={`Saison ${championships[0]?.saison || '2026/2027'} · ${todayLabel()}`}
        title={<>Bonjour, <em>{firstname}.</em></>}
        description="Voici l’état de votre écosystème footballistique aujourd’hui."
        actions={
          <>
            <Link to="/clubs/add" className="btn btn-ghost">
              <i className="bi bi-shield-plus" aria-hidden="true" /> Ajouter un club
            </Link>
            <Link to="/matches/add" className="btn btn-hub">
              <i className="bi bi-plus-lg" aria-hidden="true" /> Planifier un match
            </Link>
          </>
        }
      />

      <section className="stats-grid" aria-label="Statistiques générales">
        <StatCard
          label="Clubs"
          value={clubs.length}
          icon="bi-shield-fill"
          caption={`${new Set(clubs.map((club) => club.ville)).size} villes représentées`}
          accent="green"
        />
        <StatCard
          label="Joueurs"
          value={players.length}
          icon="bi-people-fill"
          caption={clubs.length ? `${(players.length / clubs.length).toFixed(1)} joueurs par club` : 'Aucun club'}
          accent="lime"
        />
        <StatCard
          label="Championnats"
          value={championships.length}
          icon="bi-trophy-fill"
          caption={`${countries} pays couverts`}
          accent="gold"
        />
        <StatCard
          label="Matchs"
          value={matches.length}
          icon="bi-calendar3"
          caption={`${recentCount} rencontres jouées`}
          accent="slate"
        />
        <StatCard
          label="À venir"
          value={upcoming.length}
          icon="bi-hourglass-split"
          caption={`Prochain : ${nextMatch ? formatShortDay(nextMatch.date).day + ' ' + formatShortDay(nextMatch.date).month : 'à définir'}`}
          accent="orange"
        />
      </section>

      {nextMatch ? (
        <section className="match-spotlight">
          <div className="match-spotlight__pitch" aria-hidden="true" />
          <div className="match-spotlight__head">
            <span className="eyebrow eyebrow--light">Prochain rendez-vous</span>
            <span className="match-spotlight__league">
              <i className="bi bi-trophy" aria-hidden="true" /> {nextLeague?.nom || 'Match'}
            </span>
          </div>

          <div className="match-spotlight__body">
            <Link className="spotlight-team" to={`/clubs/${nextClubA?.id}`}>
              <ClubLogo club={nextClubA} size="xl" />
              <span>
                <strong>{nextClubA?.nom}</strong>
                <small>Domicile</small>
              </span>
            </Link>

            <div className="spotlight-center">
              <span className="spotlight-vs">VS</span>
              <div className="spotlight-date">
                <span>{formatShortDay(nextMatch.date).weekday}</span>
                <strong>{formatShortDay(nextMatch.date).day}</strong>
                <span>{formatShortDay(nextMatch.date).month}</span>
              </div>
              <small><i className="bi bi-geo-alt" aria-hidden="true" /> {nextMatch.stade}</small>
            </div>

            <Link className="spotlight-team spotlight-team--away" to={`/clubs/${nextClubB?.id}`}>
              <ClubLogo club={nextClubB} size="xl" />
              <span>
                <strong>{nextClubB?.nom}</strong>
                <small>Extérieur</small>
              </span>
            </Link>
          </div>

          <div className="match-spotlight__foot">
            <span><i className="bi bi-calendar3" aria-hidden="true" /> {formatLongDate(nextMatch.date)}</span>
            <MatchStatusBadge statut={nextMatch.statut} />
            <Link to={`/matches/${nextMatch.id}`} className="match-spotlight__cta">
              Fiche du match <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : (
        <section className="match-spotlight match-spotlight--empty">
          <i className="bi bi-calendar-plus" aria-hidden="true" />
          <div>
            <h2>Aucun match programmé</h2>
            <p>Le calendrier attend sa prochaine affiche.</p>
          </div>
          <Link className="btn btn-neon" to="/matches/add">Planifier un match</Link>
        </section>
      )}

      <div className="dashboard-grid">
        <section className="panel panel--standings">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Classement</span>
              <h2>{selectedLeague?.nom || 'Compétition'}</h2>
            </div>
            <div className="panel__tools">
              <select
                className="form-select form-select-sm"
                value={selectedLeague?.id || ''}
                onChange={(event) => setSelectedLeagueId(event.target.value)}
                aria-label="Choisir un championnat pour le classement"
              >
                {championships.map((league) => (
                  <option key={league.id} value={league.id}>{league.nom}</option>
                ))}
              </select>
              <Link to={`/championnats/${selectedLeague?.id}`} className="panel__link">
                Détails <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <StandingsTable standings={standings} compact limit={6} />
          <div className="panel__foot">
            <span><i className="bi bi-info-circle" aria-hidden="true" /> Classement calculé sur les matchs terminés</span>
            <span>{leagueMatches.filter((match) => match.statut === 'Finished').length} matchs joués</span>
          </div>
        </section>

        <section className="panel panel--scorers">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Buteurs</span>
              <h2>Top buteurs</h2>
            </div>
            <Link to="/joueurs" className="panel__link">
              Tous les joueurs <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </div>
          <TopScorers players={players} clubs={clubs} limit={5} />
          <div className="scorers-footer">
            <span><i className="bi bi-bullseye" aria-hidden="true" /> {players.reduce((total, player) => total + Number(player.buts || 0), 0)} buts enregistrés</span>
            <Link to="/joueurs/add">Ajouter un joueur</Link>
          </div>
        </section>

        <section className="panel panel--upcoming">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Calendrier</span>
              <h2>Prochains matchs</h2>
            </div>
            <Link to="/matches" className="panel__link">Tout voir <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <div className="fixture-list">
            {upcoming.slice(0, 3).map((match) => {
              const clubA = clubs.find((club) => club.id === match.equipe1Id);
              const clubB = clubs.find((club) => club.id === match.equipe2Id);
              const day = formatShortDay(match.date);
              return (
                <Link className="fixture-row" key={match.id} to={`/matches/${match.id}`}>
                  <span className="fixture-date">
                    <small>{day.month}</small>
                    <strong>{day.day}</strong>
                    <small>{day.weekday}</small>
                  </span>
                  <span className="fixture-teams">
                    <span><ClubLogo club={clubA} size="xs" /> {clubA?.nom}</span>
                    <span><ClubLogo club={clubB} size="xs" /> {clubB?.nom}</span>
                  </span>
                  <span className="fixture-meta">
                    <small>{match.stade}</small>
                    <MatchStatusBadge statut={match.statut} />
                  </span>
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="panel panel--results">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Résultats</span>
              <h2>Derniers matchs</h2>
            </div>
            <Link to="/matches" className="panel__link">Tous les résultats <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <div className="result-list">
            {recent.map((match) => {
              const clubA = clubs.find((club) => club.id === match.equipe1Id);
              const clubB = clubs.find((club) => club.id === match.equipe2Id);
              return (
                <Link className="result-row" key={match.id} to={`/matches/${match.id}`}>
                  <span className="result-row__date">{formatShortDay(match.date).day} {formatShortDay(match.date).month}</span>
                  <span className="result-row__team">
                    <ClubLogo club={clubA} size="xs" />
                    <span>{clubA?.nom}</span>
                  </span>
                  <strong className="result-row__score">{match.scoreEquipe1} — {match.scoreEquipe2}</strong>
                  <span className="result-row__team result-row__team--away">
                    <span>{clubB?.nom}</span>
                    <ClubLogo club={clubB} size="xs" />
                  </span>
                  <i className="bi bi-chevron-right" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="panel panel--favorites">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Votre sélection</span>
              <h2>Clubs favoris</h2>
            </div>
            <Link to="/clubs" className="panel__link">Explorer <i className="bi bi-arrow-up-right" aria-hidden="true" /></Link>
          </div>

          {favoriteClubs.length ? (
            <div className="favorite-mini-grid">
              {favoriteClubs.map((club) => (
                <div className="favorite-mini" key={club.id}>
                  <Link to={`/clubs/${club.id}`}>
                    <ClubLogo club={club} size="md" />
                    <span>
                      <strong>{club.nom}</strong>
                      <small>{club.ville}</small>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="favorite-toggle is-active"
                    onClick={() => dispatch(toggleFavorite(club.id))}
                    aria-label={`Retirer ${club.nom} des favoris`}
                  >
                    <i className="bi bi-heart-fill" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="favorites-empty">
              <i className="bi bi-heart" aria-hidden="true" />
              <p>Ajoutez un club à vos favoris depuis sa fiche pour le retrouver ici.</p>
              <Link className="btn btn-sm btn-ghost" to="/clubs">Parcourir les clubs</Link>
            </div>
          )}
        </section>

        <section className="panel quick-actions">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Raccourcis</span>
              <h2>Actions rapides</h2>
            </div>
          </div>
          <div className="quick-actions__grid">
            <Link to="/championnats/add">
              <i className="bi bi-trophy" aria-hidden="true" />
              <span>Nouveau championnat</span>
            </Link>
            <Link to="/clubs/add">
              <i className="bi bi-shield-plus" aria-hidden="true" />
              <span>Nouveau club</span>
            </Link>
            <Link to="/joueurs/add">
              <i className="bi bi-person-plus" aria-hidden="true" />
              <span>Nouveau joueur</span>
            </Link>
            <Link to="/matches/add">
              <i className="bi bi-calendar-plus" aria-hidden="true" />
              <span>Planifier un match</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
