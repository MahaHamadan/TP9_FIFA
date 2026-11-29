import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import ClubLogo from '../../components/ClubLogo';
import MatchStatusBadge from '../../components/MatchStatusBadge';
import EntityNotFound from '../../components/EntityNotFound';
import ConfirmModal from '../../components/ConfirmModal';
import AlertBanner from '../../components/AlertBanner';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectMatchesLoading,
} from '../../redux/selectors';
import { deleteMatch, updateMatch } from '../../redux/actions/matchActions';
import {
  formatLongDate,
  formatShortDay,
  getClubResults,
  getClubRecord,
  getStandings,
} from '../../utils/football';

const resultForClub = (match, clubId) => {
  const isHome = match.equipe1Id === clubId;
  const scored = Number(isHome ? match.scoreEquipe1 : match.scoreEquipe2);
  const conceded = Number(isHome ? match.scoreEquipe2 : match.scoreEquipe1);
  if (scored > conceded) return 'W';
  if (scored === conceded) return 'D';
  return 'L';
};

export default function MatchDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const matches = useSelector(selectMatches);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectMatchesLoading);

  const match = matches.find((item) => item.id === id);
  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [statut, setStatut] = useState('Scheduled');
  const [scoreError, setScoreError] = useState('');
  const [scoreSuccess, setScoreSuccess] = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!match) return;
    setScoreA(match.scoreEquipe1 === null ? '' : String(match.scoreEquipe1));
    setScoreB(match.scoreEquipe2 === null ? '' : String(match.scoreEquipe2));
    setStatut(match.statut);
    setScoreError('');
    setScoreSuccess('');
  }, [match?.id]);

  if (!match) {
    return (
      <EntityNotFound
        icon="bi-calendar-x"
        title="Match introuvable"
        message="Cette rencontre n’existe pas ou a été retirée du calendrier."
        backTo="/matches"
        backLabel="Retour aux matchs"
      />
    );
  }

  const clubA = clubs.find((club) => club.id === match.equipe1Id);
  const clubB = clubs.find((club) => club.id === match.equipe2Id);
  const league = championships.find((item) => item.id === clubA?.championnatId);
  const day = formatShortDay(match.date);
  const recordA = getClubRecord(matches, clubA?.id);
  const recordB = getClubRecord(matches, clubB?.id);
  const formA = getClubResults(matches, clubA?.id).slice(0, 5).reverse();
  const formB = getClubResults(matches, clubB?.id).slice(0, 5).reverse();
  const standingA = getStandings(clubs, matches, league?.id).find((row) => row.clubId === clubA?.id);
  const standingB = getStandings(clubs, matches, league?.id).find((row) => row.clubId === clubB?.id);

  const handleScoreSubmit = async (event) => {
    event.preventDefault();
    setScoreError('');
    setScoreSuccess('');

    if (statut === 'Finished') {
      if (scoreA === '' || scoreB === '') {
        setScoreError('Saisissez les deux scores pour clôturer le match.');
        return;
      }
      if (!Number.isInteger(Number(scoreA)) || !Number.isInteger(Number(scoreB)) || Number(scoreA) < 0 || Number(scoreB) < 0) {
        setScoreError('Les scores doivent être des nombres entiers positifs.');
        return;
      }
    }

    await dispatch(updateMatch(match.id, {
      ...match,
      statut,
      scoreEquipe1: statut === 'Finished' ? scoreA : null,
      scoreEquipe2: statut === 'Finished' ? scoreB : null,
    }));
    setScoreSuccess(
      statut === 'Finished'
        ? 'Le score final a été enregistré. Le classement a été recalculé.'
        : 'Le match est de nouveau programmé.',
    );
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteMatch(match.id));
      navigate('/matches', { replace: true });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={`${league?.nom || 'Match'} · ${league?.saison || ''}`}
        title={<>{clubA?.nom} <em>vs</em> {clubB?.nom}</>}
        description={`${formatLongDate(match.date)} · ${match.stade}`}
        backTo="/matches"
        backLabel="Tous les matchs"
        actions={
          <>
            <button type="button" className="btn btn-danger-outline" onClick={() => setShowDelete(true)}>
              <i className="bi bi-trash3" aria-hidden="true" /> Supprimer
            </button>
            <Link to={`/matches/edit/${match.id}`} className="btn btn-hub">
              <i className="bi bi-pencil" aria-hidden="true" /> Modifier le match
            </Link>
          </>
        }
      />

      <section className={`scoreboard ${match.statut === 'Finished' ? 'scoreboard--finished' : ''}`}>
        <div className="scoreboard__pitch" aria-hidden="true" />
        <div className="scoreboard__head">
          <span><i className="bi bi-trophy" aria-hidden="true" /> {league?.nom || 'Rencontre'}</span>
          <MatchStatusBadge statut={match.statut} />
        </div>

        <div className="scoreboard__body">
          <Link className="scoreboard__team" to={`/clubs/${clubA?.id}`}>
            <ClubLogo club={clubA} size="xl" />
            <strong>{clubA?.nom}</strong>
            <small>{clubA?.ville}</small>
            <span className="scoreboard__standing">{standingA ? `${standingA.rang}e au classement` : '—'}</span>
          </Link>

          <div className="scoreboard__center">
            {match.statut === 'Finished' ? (
              <div className="scoreboard__score">
                <strong>{match.scoreEquipe1}</strong>
                <span>—</span>
                <strong>{match.scoreEquipe2}</strong>
              </div>
            ) : (
              <div className="scoreboard__date">
                <span>{day.month}</span>
                <strong>{day.day}</strong>
                <small>{day.weekday}</small>
              </div>
            )}
            <span className="scoreboard__caption">
              {match.statut === 'Finished' ? 'Score final' : 'Coup d’envoi à venir'}
            </span>
          </div>

          <Link className="scoreboard__team scoreboard__team--away" to={`/clubs/${clubB?.id}`}>
            <ClubLogo club={clubB} size="xl" />
            <strong>{clubB?.nom}</strong>
            <small>{clubB?.ville}</small>
            <span className="scoreboard__standing">{standingB ? `${standingB.rang}e au classement` : '—'}</span>
          </Link>
        </div>

        <div className="scoreboard__meta">
          <span><i className="bi bi-calendar3" aria-hidden="true" /> {formatLongDate(match.date)}</span>
          <span><i className="bi bi-geo-alt" aria-hidden="true" /> {match.stade}</span>
          <span><i className="bi bi-shield" aria-hidden="true" /> {league?.nom || 'Compétition'}</span>
        </div>
      </section>

      <div className="match-detail-grid">
        <section className="panel match-info-panel">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Feuille de match</span>
              <h2>Informations</h2>
            </div>
            <i className="bi bi-clipboard-data panel__head-icon" aria-hidden="true" />
          </div>
          <ul className="info-list">
            <li><span>Compétition</span><strong>{league?.nom || '—'}</strong></li>
            <li><span>Saison</span><strong>{league?.saison || '—'}</strong></li>
            <li><span>Date</span><strong>{formatLongDate(match.date)}</strong></li>
            <li><span>Stade</span><strong>{match.stade}</strong></li>
            <li><span>Statut</span><strong>{match.statut === 'Finished' ? 'Terminé' : 'Programmé'}</strong></li>
            <li><span>Score</span><strong>{match.statut === 'Finished' ? `${match.scoreEquipe1} — ${match.scoreEquipe2}` : 'Non joué'}</strong></li>
          </ul>
          <div className="match-form-guide">
            <h3>Forme récente</h3>
            <div>
              <span>{clubA?.nom}</span>
              <span className="form-dots">
                {formA.length ? formA.map((item, index) => (
                  <span key={`a-${index}`} className={`form-dot form-dot--${resultForClub(item, clubA.id).toLowerCase()}`}>
                    {resultForClub(item, clubA.id)}
                  </span>
                )) : <small className="text-muted">Aucun match</small>}
              </span>
            </div>
            <div>
              <span>{clubB?.nom}</span>
              <span className="form-dots">
                {formB.length ? formB.map((item, index) => (
                  <span key={`b-${index}`} className={`form-dot form-dot--${resultForClub(item, clubB.id).toLowerCase()}`}>
                    {resultForClub(item, clubB.id)}
                  </span>
                )) : <small className="text-muted">Aucun match</small>}
              </span>
            </div>
          </div>
        </section>

        <section className="panel score-editor">
          <div className="panel__head">
            <div>
              <span className="eyebrow">Résultat</span>
              <h2>Gestion du score</h2>
            </div>
            <i className="bi bi-broadcast panel__head-icon" aria-hidden="true" />
          </div>
          <p className="score-editor__intro">
            Saisissez le score après la rencontre. Le classement du championnat est recalculé automatiquement.
          </p>

          {scoreError && <AlertBanner type="danger" onClose={() => setScoreError('')}>{scoreError}</AlertBanner>}
          {scoreSuccess && <AlertBanner type="success" onClose={() => setScoreSuccess('')}>{scoreSuccess}</AlertBanner>}

          <form onSubmit={handleScoreSubmit} className="score-editor__form">
            <div className="score-editor__status">
              <label htmlFor="match-status">Statut du match</label>
              <select
                id="match-status"
                className="form-select"
                value={statut}
                onChange={(event) => {
                  setStatut(event.target.value);
                  setScoreError('');
                  setScoreSuccess('');
                }}
              >
                <option value="Scheduled">Programmé</option>
                <option value="Finished">Terminé</option>
              </select>
            </div>

            <div className="score-editor__scores">
              <label>
                <span><ClubLogo club={clubA} size="xs" /> {clubA?.nom}</span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  className="form-control"
                  value={scoreA}
                  onChange={(event) => setScoreA(event.target.value)}
                  placeholder="0"
                  aria-label={`Score de ${clubA?.nom}`}
                  disabled={statut !== 'Finished'}
                />
              </label>
              <em>—</em>
              <label>
                <span><ClubLogo club={clubB} size="xs" /> {clubB?.nom}</span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  className="form-control"
                  value={scoreB}
                  onChange={(event) => setScoreB(event.target.value)}
                  placeholder="0"
                  aria-label={`Score de ${clubB?.nom}`}
                  disabled={statut !== 'Finished'}
                />
              </label>
            </div>

            <button type="submit" className="btn btn-hub w-100" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Enregistrement…
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  {statut === 'Finished' ? 'Enregistrer le score final' : 'Enregistrer le statut'}
                </>
              )}
            </button>
          </form>

          <div className="score-editor__record">
            <span>Bilan {clubA?.nom}</span>
            <strong>{recordA.wins}V · {recordA.draws}N · {recordA.losses}D</strong>
            <span>Bilan {clubB?.nom}</span>
            <strong>{recordB.wins}V · {recordB.draws}N · {recordB.losses}D</strong>
          </div>
        </section>
      </div>

      <div className="match-links">
        <Link to={`/championnats/${league?.id}`} className="match-link-card">
          <span><i className="bi bi-trophy" aria-hidden="true" /></span>
          <div><strong>{league?.nom}</strong><small>Voir le classement complet</small></div>
          <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </Link>
        <Link to={`/clubs/${clubA?.id}`} className="match-link-card">
          <span><ClubLogo club={clubA} size="xs" /></span>
          <div><strong>{clubA?.nom}</strong><small>Fiche du club</small></div>
          <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </Link>
        <Link to={`/clubs/${clubB?.id}`} className="match-link-card">
          <span><ClubLogo club={clubB} size="xs" /></span>
          <div><strong>{clubB?.nom}</strong><small>Fiche du club</small></div>
          <i className="bi bi-arrow-up-right" aria-hidden="true" />
        </Link>
      </div>

      <ConfirmModal
        open={showDelete}
        title="Supprimer ce match ?"
        message={`${clubA?.nom} — ${clubB?.nom} sera définitivement retiré du calendrier.`}
        confirmLabel="Supprimer le match"
        onCancel={() => setShowDelete(false)}
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
