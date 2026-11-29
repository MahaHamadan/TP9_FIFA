import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Brand from '../components/Brand';
import ClubLogo from '../components/ClubLogo';
import MatchStatusBadge from '../components/MatchStatusBadge';
import {
  selectChampionships,
  selectClubs,
  selectCurrentUser,
  selectMatches,
  selectPlayers,
} from '../redux/selectors';
import {
  formatLongDate,
  formatShortDay,
  getClubsByChampionship,
  getMatchesByChampionship,
  getStandings,
  getUpcomingMatches,
  sortMatchesByDate,
} from '../utils/football';

const countryFlags = {
  Maroc: 'MA',
  France: 'FR',
  Espagne: 'ES',
  Angleterre: 'EN',
};

export default function LandingPage() {
  const currentUser = useSelector(selectCurrentUser);
  const championships = useSelector(selectChampionships);
  const clubs = useSelector(selectClubs);
  const players = useSelector(selectPlayers);
  const matches = useSelector(selectMatches);

  const upcoming = getUpcomingMatches(matches);
  const nextMatch = upcoming[0];
  const nextClubA = clubs.find((club) => club.id === nextMatch?.equipe1Id);
  const nextClubB = clubs.find((club) => club.id === nextMatch?.equipe2Id);
  const nextLeague = championships.find((league) => league.id === nextClubA?.championnatId);
  const heroStandings = getStandings(clubs, matches, 'ch1').slice(0, 4);
  const topScorers = [...players].sort((a, b) => b.buts - a.buts).slice(0, 3);
  const recentMatches = sortMatchesByDate(
    matches.filter((match) => match.statut === 'Finished'),
    'desc',
  ).slice(0, 3);
  const accountLink = currentUser ? '/dashboard' : '/login';

  return (
    <div className="landing-page">
      <section className="landing-hero" id="accueil">
        <img
          className="landing-hero__image"
          src="/assets/stadium-hero.svg"
          alt=""
          aria-hidden="true"
        />
        <div className="landing-hero__shade" aria-hidden="true" />
        <div className="landing-hero__grain" aria-hidden="true" />

        <header className="landing-nav container-xxl">
          <Link to="/" className="landing-nav__brand" aria-label="Football Hub — Accueil">
            <Brand light />
          </Link>

          <nav className="landing-nav__links" aria-label="Navigation du site">
            <a href="#accueil">Accueil</a>
            <a href="#competitions">Compétitions</a>
            <a href="#plateforme">La plateforme</a>
            <a href="#agenda">Agenda</a>
          </nav>

          <div className="landing-nav__actions">
            {currentUser ? (
              <>
                <span className="landing-nav__user">
                  <span className="live-dot" aria-hidden="true" /> {currentUser.nom.split(' ')[0]}
                </span>
                <Link className="btn btn-sm btn-neon" to="/dashboard">
                  Tableau de bord <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <>
                <Link className="landing-nav__login" to="/login">Se connecter</Link>
                <Link className="btn btn-sm btn-neon" to="/register">S’inscrire</Link>
              </>
            )}
          </div>
        </header>

        <div className="landing-hero__inner container-xxl">
          <div className="landing-hero__copy">
            <div className="hero-kicker">
              <span className="hero-kicker__mark"><i className="bi bi-dribbble" aria-hidden="true" /></span>
              <span>La plateforme du football · Saison {championships[0]?.saison || '2026/2027'}</span>
            </div>

            <h1 className="hero-title">
              MANAGE
              <span>THE GAME.</span>
            </h1>

            <p className="hero-subtitle">
              Votre plateforme complète de gestion du football. Pilotez les compétitions,
              les clubs, les effectifs et chaque rencontre depuis un seul terrain de jeu.
            </p>

            <div className="hero-actions">
              {currentUser ? (
                <Link className="btn btn-neon btn-lg" to="/dashboard">
                  Accéder au tableau de bord <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link className="btn btn-neon btn-lg" to="/login">
                    Se connecter <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-ghost-light btn-lg" to="/register">
                    S’inscrire
                  </Link>
                </>
              )}
            </div>

            <div className="hero-proof">
              <div className="hero-proof__avatars" aria-hidden="true">
                <span>RCA</span>
                <span>WAC</span>
                <span>PSG</span>
                <span>RMA</span>
              </div>
              <p>
                <strong>{championships.length} compétitions</strong>
                <span>{clubs.length} clubs · {players.length} joueurs · {matches.length} matchs</span>
              </p>
            </div>
          </div>

          <aside className="hero-fixture">
            <div className="hero-fixture__top">
              <span><i className="bi bi-broadcast" aria-hidden="true" /> Prochain coup d’envoi</span>
              <MatchStatusBadge statut="Scheduled" />
            </div>
            {nextMatch ? (
              <>
                <p className="hero-fixture__league">{nextLeague?.nom || 'Compétition'} · Journée à venir</p>
                <div className="hero-fixture__teams">
                  <div className="hero-fixture__team">
                    <ClubLogo club={nextClubA} size="lg" />
                    <strong>{nextClubA?.nom}</strong>
                    <small>Domicile</small>
                  </div>
                  <div className="hero-fixture__vs">
                    <span>VS</span>
                    <small>{formatShortDay(nextMatch.date).day} {formatShortDay(nextMatch.date).month}</small>
                  </div>
                  <div className="hero-fixture__team">
                    <ClubLogo club={nextClubB} size="lg" />
                    <strong>{nextClubB?.nom}</strong>
                    <small>Extérieur</small>
                  </div>
                </div>
                <div className="hero-fixture__meta">
                  <span><i className="bi bi-calendar3" aria-hidden="true" /> {formatLongDate(nextMatch.date)}</span>
                  <span><i className="bi bi-geo-alt" aria-hidden="true" /> {nextMatch.stade}</span>
                </div>
                <Link className="hero-fixture__link" to={currentUser ? `/matches/${nextMatch.id}` : accountLink}>
                  {currentUser ? 'Ouvrir la fiche du match' : 'Se connecter pour suivre le match'}
                  <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <div className="hero-fixture__empty">Le calendrier sera bientôt disponible.</div>
            )}
            <div className="hero-fixture__corner" aria-hidden="true" />
          </aside>
        </div>

        <div className="landing-hero__footer container-xxl">
          <div className="hero-numbers">
            <span><strong>{championships.length}</strong> Championnats</span>
            <span><strong>{clubs.length}</strong> Clubs</span>
            <span><strong>{players.length}</strong> Joueurs</span>
            <span><strong>{upcoming.length}</strong> Matchs à venir</span>
          </div>
          <a className="scroll-cue" href="#competitions">
            <span>Explorer</span>
            <i className="bi bi-arrow-down" aria-hidden="true" />
          </a>
        </div>
      </section>

      <div className="landing-ticker" aria-hidden="true">
        <div className="landing-ticker__track">
          <span>FOOTBALL HUB <i className="bi bi-star-fill" /></span>
          <span>GESTION DES COMPÉTITIONS <i className="bi bi-star-fill" /></span>
          <span>CLUBS &amp; EFFECTIFS <i className="bi bi-star-fill" /></span>
          <span>CALENDRIER DES MATCHS <i className="bi bi-star-fill" /></span>
          <span>STATISTIQUES EN TEMPS RÉEL <i className="bi bi-star-fill" /></span>
          <span>FOOTBALL HUB <i className="bi bi-star-fill" /></span>
          <span>GESTION DES COMPÉTITIONS <i className="bi bi-star-fill" /></span>
          <span>CLUBS &amp; EFFECTIFS <i className="bi bi-star-fill" /></span>
          <span>CALENDRIER DES MATCHS <i className="bi bi-star-fill" /></span>
          <span>STATISTIQUES EN TEMPS RÉEL <i className="bi bi-star-fill" /></span>
        </div>
      </div>

      <main className="landing-main">
        <section className="lp-section container-xxl" id="competitions">
          <div className="lp-section__head">
            <div>
              <span className="eyebrow">Le terrain des opérations</span>
              <h2>Des compétitions.<br /><em>Une seule plateforme.</em></h2>
            </div>
            <p>
              Chaque championnat rassemble ses clubs, ses effectifs et son calendrier.
              Toutes les données restent synchronisées dans un store Redux unique.
            </p>
          </div>

          <div className="league-grid">
            {championships.map((league, index) => {
              const leagueClubs = getClubsByChampionship(clubs, league.id);
              const leagueMatches = getMatchesByChampionship(matches, clubs, league.id);
              return (
                <article className="league-card" key={league.id}>
                  <div className="league-card__top">
                    <span className="league-card__index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="league-card__country">{countryFlags[league.pays] || league.pays.slice(0, 2).toUpperCase()}</span>
                  </div>
                  <span className="league-card__icon"><i className="bi bi-trophy" aria-hidden="true" /></span>
                  <h3>{league.nom}</h3>
                  <p>{league.pays} <span>·</span> {league.saison}</p>
                  <div className="league-card__stats">
                    <span><strong>{leagueClubs.length}</strong> clubs</span>
                    <span><strong>{leagueMatches.length}</strong> matchs</span>
                  </div>
                  <Link to={currentUser ? `/championnats/${league.id}` : accountLink} className="league-card__link">
                    Explorer la compétition <i className="bi bi-arrow-up-right" aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        <section className="lp-platform" id="plateforme">
          <div className="container-xxl">
            <div className="lp-platform__grid">
              <div className="lp-platform__copy">
                <span className="eyebrow eyebrow--light">Conçu pour le terrain</span>
                <h2>Tout ce qu’il faut.<br /><em>Rien de superflu.</em></h2>
                <p>
                  Une salle de contrôle pensée pour les fédérations, les ligues et les clubs.
                  Simple à prendre en main, précise dans les détails.
                </p>

                <div className="feature-list">
                  <div className="feature-item">
                    <span><i className="bi bi-trophy-fill" aria-hidden="true" /></span>
                    <div>
                      <h3>Pilotez les compétitions</h3>
                      <p>Championnats, affiliations des clubs et classements calculés automatiquement.</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <span><i className="bi bi-people-fill" aria-hidden="true" /></span>
                    <div>
                      <h3>Gardez le vestiaire aligné</h3>
                      <p>Effectifs, postes, numéros et statistiques individuelles toujours à jour.</p>
                    </div>
                  </div>
                  <div className="feature-item">
                    <span><i className="bi bi-calendar2-check-fill" aria-hidden="true" /></span>
                    <div>
                      <h3>Maîtrisez le calendrier</h3>
                      <p>Programmez les rencontres, saisissez les scores et suivez les résultats.</p>
                    </div>
                  </div>
                </div>

                <Link className="btn btn-neon" to={accountLink}>
                  Entrer dans le jeu <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              </div>

              <div className="preview-panel">
                <div className="preview-panel__top">
                  <div>
                    <span>Vue compétition</span>
                    <strong>Botola Pro</strong>
                  </div>
                  <span className="preview-panel__live"><span className="live-dot" /> En direct</span>
                </div>

                <div className="preview-standings">
                  <div className="preview-standings__head">
                    <span>#</span><span>Club</span><span>J</span><span>Pts</span>
                  </div>
                  {heroStandings.map((row) => (
                    <div className="preview-row" key={row.clubId}>
                      <span className={`preview-rank ${row.rang === 1 ? 'is-first' : ''}`}>{row.rang}</span>
                      <span className="preview-club">
                        <img src={row.logo} alt="" aria-hidden="true" />
                        {row.nom}
                      </span>
                      <span>{row.joues}</span>
                      <strong>{row.points}</strong>
                    </div>
                  ))}
                </div>

                <div className="preview-scorers">
                  <div className="preview-scorers__head">
                    <span>Meilleurs buteurs</span>
                    <i className="bi bi-lightning-charge-fill" aria-hidden="true" />
                  </div>
                  {topScorers.map((player, index) => (
                    <div className="preview-scorer" key={player.id}>
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <div>
                        <strong>{player.nom}</strong>
                        <small>{clubs.find((club) => club.id === player.clubId)?.nom}</small>
                      </div>
                      <em>{player.buts}<small>buts</small></em>
                    </div>
                  ))}
                </div>

                <div className="preview-panel__footer">
                  <span><i className="bi bi-database-check" aria-hidden="true" /> Données Redux synchronisées</span>
                  <span className="preview-panel__signal"><i /><i /><i /></span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-section lp-section--agenda container-xxl" id="agenda">
          <div className="lp-section__head">
            <div>
              <span className="eyebrow">À vos agendas</span>
              <h2>Les prochains<br /><em>coups d’envoi.</em></h2>
            </div>
            <Link className="lp-text-link" to={accountLink}>
              Voir tout le calendrier <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>

          <div className="agenda-grid">
            {upcoming.slice(0, 3).map((match) => {
              const clubA = clubs.find((club) => club.id === match.equipe1Id);
              const clubB = clubs.find((club) => club.id === match.equipe2Id);
              const league = championships.find((item) => item.id === clubA?.championnatId);
              const day = formatShortDay(match.date);
              return (
                <article className="agenda-card" key={match.id}>
                  <div className="agenda-card__date">
                    <span>{day.weekday}</span>
                    <strong>{day.day}</strong>
                    <span>{day.month}</span>
                  </div>
                  <div className="agenda-card__body">
                    <span className="agenda-card__league">{league?.nom}</span>
                    <div className="agenda-card__teams">
                      <span><ClubLogo club={clubA} size="xs" /> {clubA?.nom}</span>
                      <span><ClubLogo club={clubB} size="xs" /> {clubB?.nom}</span>
                    </div>
                    <small><i className="bi bi-geo-alt" aria-hidden="true" /> {match.stade}</small>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="results-strip">
            <div className="results-strip__title">
              <span className="eyebrow">Derniers résultats</span>
              <h3>Le tableau d’affichage</h3>
            </div>
            <div className="results-strip__items">
              {recentMatches.map((match) => {
                const clubA = clubs.find((club) => club.id === match.equipe1Id);
                const clubB = clubs.find((club) => club.id === match.equipe2Id);
                return (
                  <div className="result-mini" key={match.id}>
                    <span>{clubA?.nom}</span>
                    <strong>{match.scoreEquipe1} — {match.scoreEquipe2}</strong>
                    <span>{clubB?.nom}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="lp-cta container-xxl">
          <div className="lp-cta__inner">
            <div className="lp-cta__pitch" aria-hidden="true" />
            <span className="eyebrow eyebrow--light">Le jeu commence maintenant</span>
            <h2>Prêt à prendre<br /><em>les commandes ?</em></h2>
            <p>Rejoignez la plateforme et gérez votre univers footballistique de A à Z.</p>
            <div className="lp-cta__actions">
              {currentUser ? (
                <Link className="btn btn-neon btn-lg" to="/dashboard">
                  Ouvrir mon tableau de bord <i className="bi bi-arrow-up-right" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link className="btn btn-neon btn-lg" to="/register">
                    Créer un compte <i className="bi bi-arrow-up-right" aria-hidden="true" />
                  </Link>
                  <Link className="btn btn-ghost-light btn-lg" to="/login">Se connecter</Link>
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="container-xxl landing-footer__inner">
          <div className="landing-footer__brand">
            <Brand light />
            <p>La plateforme qui fait avancer le football.</p>
          </div>
          <div className="landing-footer__links">
            <div>
              <strong>Plateforme</strong>
              <a href="#competitions">Compétitions</a>
              <a href="#plateforme">Fonctionnalités</a>
              <a href="#agenda">Calendrier</a>
            </div>
            <div>
              <strong>Compte</strong>
              <Link to="/login">Se connecter</Link>
              <Link to="/register">S’inscrire</Link>
              <Link to="/dashboard">Tableau de bord</Link>
            </div>
          </div>
          <div className="landing-footer__meta">
            <span>© {new Date().getFullYear()} Football Hub. Projet de gestion footballistique.</span>
            <span>Conçu avec React 18 · Redux Classique</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
