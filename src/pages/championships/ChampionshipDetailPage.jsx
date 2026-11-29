import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import StandingsTable from '../../components/StandingsTable';
import ClubLogo from '../../components/ClubLogo';
import PlayerAvatar from '../../components/PlayerAvatar';
import MatchListItem from '../../components/MatchListItem';
import MatchStatusBadge from '../../components/MatchStatusBadge';
import EmptyState from '../../components/EmptyState';
import EntityNotFound from '../../components/EntityNotFound';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectPlayers,
} from '../../redux/selectors';
import {
  formatLongDate,
  getClubsByChampionship,
  getFinishedMatches,
  getMatchesByChampionship,
  getPlayersByClub,
  getStandings,
  getUpcomingMatches,
} from '../../utils/football';

const countryCode = {
  Maroc: 'MA',
  France: 'FR',
  Espagne: 'ES',
  Angleterre: 'EN',
};

export default function ChampionshipDetailPage() {
  const { id } = useParams();
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);

  const league = championships.find((item) => item.id === id);
  if (!league) {
    return (
      <EntityNotFound
        icon="bi-trophy"
        title="Championnat introuvable"
        message="Ce championnat n’existe pas ou a été supprimé du store."
        backTo="/championnats"
        backLabel="Retour aux championnats"
      />
    );
  }

  const leagueClubs = getClubsByChampionship(clubs, league.id);
  const leaguePlayers = players.filter((player) =>
    leagueClubs.some((club) => club.id === player.clubId),
  );
  const leagueMatches = getMatchesByChampionship(matches, clubs, league.id);
  const standings = getStandings(clubs, matches, league.id);
  const finishedMatches = getFinishedMatches(leagueMatches);
  const finishedCount = finishedMatches.length;
  const leader = finishedCount > 0 ? standings[0] : null;
  const topScorer = [...leaguePlayers].sort((a, b) => b.buts - a.buts)[0];
  const scorerClub = clubs.find((club) => club.id === topScorer?.clubId);
  const upcoming = getUpcomingMatches(leagueMatches);
  const nextMatch = upcoming[0];
  const nextA = clubs.find((club) => club.id === nextMatch?.equipe1Id);
  const nextB = clubs.find((club) => club.id === nextMatch?.equipe2Id);
  const orderedMatches = [...upcoming, ...finishedMatches].slice(0, 6);

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={`${league.pays} · Saison ${league.saison}`}
        title={league.nom}
        description="Vue d’ensemble de la compétition, du classement aux prochaines affiches."
        backTo="/championnats"
        backLabel="Tous les championnats"
        actions={
          <>
            <Link to="/matches/add" className="btn btn-ghost">
              <i className="bi bi-calendar-plus" aria-hidden="true" /> Planifier un match
            </Link>
            <Link to={`/championnats/edit/${league.id}`} className="btn btn-hub">
              <i className="bi bi-pencil" aria-hidden="true" /> Modifier
            </Link>
          </>
        }
      />

      <section className="metric-strip">
        <div className="metric-strip__identity">
          <span className="metric-strip__crest"><i className="bi bi-trophy-fill" aria-hidden="true" /></span>
          <span>
            <small>Compétition</small>
            <strong>{league.nom}</strong>
            <em>{countryCode[league.pays] || league.pays.slice(0, 2).toUpperCase()} · {league.pays}</em>
          </span>
        </div>
        <div><small>Clubs affiliés</small><strong>{leagueClubs.length}</strong></div>
        <div><small>Joueurs inscrits</small><strong>{leaguePlayers.length}</strong></div>
        <div><small>Matchs joués</small><strong>{finishedCount}</strong></div>
        <div className="metric-strip__leader">
          <small>Leader actuel</small>
          {leader ? (
            <span>
              <img src={leader.logo} alt="" aria-hidden="true" /> <strong>{leader.nom}</strong>
            </span>
          ) : (
            <strong>—</strong>
          )}
        </div>
      </section>

      <div className="detail-grid detail-grid--league">
        <section className="panel panel--table">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Classement général</span>
              <h2>La course au titre</h2>
            </div>
            <span className="panel__badge">{league.saison}</span>
          </div>
          <StandingsTable standings={standings} />
          <div className="panel__foot">
            <span><i className="bi bi-info-circle" aria-hidden="true" /> 3 points pour une victoire, 1 pour un nul</span>
            <span>{standings.length} clubs classés</span>
          </div>
        </section>

        <aside className="league-aside">
          <section className="panel league-highlight">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Meilleur buteur</span>
                <h2>L’arme fatale</h2>
              </div>
              <i className="bi bi-bullseye panel__head-icon" aria-hidden="true" />
            </div>
            {topScorer ? (
              <Link className="league-scorer" to={`/joueurs/${topScorer.id}`}>
                <PlayerAvatar player={topScorer} size="lg" />
                <span>
                  <strong>{topScorer.nom}</strong>
                  <small>{scorerClub?.nom} · {topScorer.poste}</small>
                </span>
                <em>{topScorer.buts}<small>buts</small></em>
              </Link>
            ) : (
              <p className="text-muted small mb-0">Aucun joueur rattaché à cette compétition.</p>
            )}
          </section>

          <section className="panel league-next">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Prochaine affiche</span>
                <h2>À ne pas manquer</h2>
              </div>
            </div>
            {nextMatch ? (
              <>
                <div className="league-next__teams">
                  <span><ClubLogo club={nextA} size="sm" /> {nextA?.nom}</span>
                  <em>VS</em>
                  <span><ClubLogo club={nextB} size="sm" /> {nextB?.nom}</span>
                </div>
                <div className="league-next__meta">
                  <span><i className="bi bi-calendar3" aria-hidden="true" /> {formatLongDate(nextMatch.date)}</span>
                  <span><i className="bi bi-geo-alt" aria-hidden="true" /> {nextMatch.stade}</span>
                  <MatchStatusBadge statut={nextMatch.statut} />
                </div>
                <Link className="btn btn-soft w-100" to={`/matches/${nextMatch.id}`}>
                  Voir le match <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <p className="text-muted small mb-0">Aucune rencontre programmée pour le moment.</p>
            )}
          </section>

          <section className="panel league-facts">
            <div className="panel__head">
              <div>
                <span className="eyebrow">Repères</span>
                <h2>Chiffres clés</h2>
              </div>
            </div>
            <ul>
              <li><span>Meilleure attaque</span><strong>{[...standings].sort((a, b) => b.butsPour - a.butsPour)[0]?.nom || '—'}</strong></li>
              <li><span>Meilleure défense</span><strong>{[...standings].sort((a, b) => a.butsContre - b.butsContre)[0]?.nom || '—'}</strong></li>
              <li><span>Total buts</span><strong>{standings.reduce((sum, row) => sum + row.butsPour, 0)}</strong></li>
              <li><span>Matchs à venir</span><strong>{upcoming.length}</strong></li>
            </ul>
          </section>
        </aside>
      </div>

      <section className="panel detail-clubs">
        <div className="panel__head">
          <div>
            <span className="eyebrow">Clubs affiliés</span>
            <h2>Les forces en présence</h2>
          </div>
          <Link to="/clubs/add" className="panel__link">Ajouter un club <i className="bi bi-plus-lg" aria-hidden="true" /></Link>
        </div>

        {leagueClubs.length ? (
          <div className="club-mini-grid">
            {leagueClubs.map((club) => {
              const roster = getPlayersByClub(players, club.id);
              return (
                <Link className="club-mini" to={`/clubs/${club.id}`} key={club.id}>
                  <ClubLogo club={club} size="md" />
                  <span>
                    <strong>{club.nom}</strong>
                    <small>{club.ville} · {roster.length} joueur{roster.length > 1 ? 's' : ''}</small>
                  </span>
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="bi-shield"
            title="Aucun club affilié"
            message="Ajoutez un club à cette compétition pour débuter la saison."
            action={{ label: 'Ajouter un club', to: '/clubs/add', icon: 'bi-plus-lg' }}
          />
        )}
      </section>

      <section className="panel detail-matches">
        <div className="panel__head">
          <div>
            <span className="eyebrow">Calendrier</span>
            <h2>Les rencontres</h2>
          </div>
          <Link to="/matches" className="panel__link">Tous les matchs <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>

        {orderedMatches.length ? (
          <div className="match-list">
            {orderedMatches.map((match) => (
              <MatchListItem key={match.id} match={match} clubs={clubs} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="bi-calendar-x"
            title="Aucun match"
            message="Planifiez la première rencontre de cette compétition."
            action={{ label: 'Planifier un match', to: '/matches/add', icon: 'bi-plus-lg' }}
          />
        )}
      </section>
    </div>
  );
}
