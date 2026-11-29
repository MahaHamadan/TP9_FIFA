import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import AlertBanner from '../../components/AlertBanner';
import EntityNotFound from '../../components/EntityNotFound';
import ClubLogo from '../../components/ClubLogo';
import MatchStatusBadge from '../../components/MatchStatusBadge';
import { addMatch, updateMatch } from '../../redux/actions/matchActions';
import {
  selectChampionships,
  selectClubs,
  selectMatches,
  selectMatchesLoading,
} from '../../redux/selectors';
import { formatLongDate, todayISO } from '../../utils/football';

const dateInSevenDays = () => {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const emptyForm = () => ({
  equipe1Id: '',
  equipe2Id: '',
  date: dateInSevenDays(),
  stade: '',
  statut: 'Scheduled',
  scoreEquipe1: '',
  scoreEquipe2: '',
});

export default function MatchFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const matches = useSelector(selectMatches);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectMatchesLoading);
  const match = matches.find((item) => item.id === id);
  const isEdit = Boolean(id);

  const [form, setForm] = useState(() => {
    if (match) {
      return {
        equipe1Id: match.equipe1Id,
        equipe2Id: match.equipe2Id,
        date: match.date,
        stade: match.stade,
        statut: match.statut,
        scoreEquipe1: match.scoreEquipe1 === null ? '' : String(match.scoreEquipe1),
        scoreEquipe2: match.scoreEquipe2 === null ? '' : String(match.scoreEquipe2),
      };
    }
    return emptyForm();
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (match) {
      setForm({
        equipe1Id: match.equipe1Id,
        equipe2Id: match.equipe2Id,
        date: match.date,
        stade: match.stade,
        statut: match.statut,
        scoreEquipe1: match.scoreEquipe1 === null ? '' : String(match.scoreEquipe1),
        scoreEquipe2: match.scoreEquipe2 === null ? '' : String(match.scoreEquipe2),
      });
    }
  }, [match?.id]);

  if (isEdit && !match) {
    return (
      <EntityNotFound
        icon="bi-calendar-x"
        title="Match introuvable"
        message="Impossible de modifier un match qui n’existe pas."
        backTo="/matches"
        backLabel="Retour aux matchs"
      />
    );
  }

  const teamA = clubs.find((club) => club.id === form.equipe1Id);
  const teamB = clubs.find((club) => club.id === form.equipe2Id);
  const leagueA = championships.find((league) => league.id === teamA?.championnatId);
  const leagueB = championships.find((league) => league.id === teamB?.championnatId);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => {
      if (name === 'equipe1Id' && value === previous.equipe2Id) {
        return { ...previous, equipe1Id: value, equipe2Id: '' };
      }
      return { ...previous, [name]: value };
    });
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    const scoreA = Number(form.scoreEquipe1);
    const scoreB = Number(form.scoreEquipe2);

    if (!form.equipe1Id) nextErrors.equipe1Id = 'Sélectionnez le club à domicile.';
    if (!form.equipe2Id) nextErrors.equipe2Id = 'Sélectionnez le club à l’extérieur.';
    if (form.equipe1Id && form.equipe1Id === form.equipe2Id) {
      nextErrors.equipe2Id = 'Les deux équipes doivent être différentes.';
    }
    if (!clubs.some((club) => club.id === form.equipe1Id)) nextErrors.equipe1Id = 'Club invalide.';
    if (!clubs.some((club) => club.id === form.equipe2Id)) nextErrors.equipe2Id = 'Club invalide.';
    if (!form.date) nextErrors.date = 'Choisissez la date du match.';
    else if (Number.isNaN(new Date(`${form.date}T12:00:00`).getTime())) nextErrors.date = 'Date invalide.';
    if (form.stade.trim().length < 2) nextErrors.stade = 'Indiquez le stade de la rencontre.';
    if (!['Scheduled', 'Finished'].includes(form.statut)) nextErrors.statut = 'Statut invalide.';
    if (form.statut === 'Finished') {
      if (form.scoreEquipe1 === '' || form.scoreEquipe2 === '') {
        nextErrors.scoreEquipe1 = 'Renseignez les deux scores.';
      } else if (
        !Number.isInteger(scoreA) || scoreA < 0 || scoreA > 99 ||
        !Number.isInteger(scoreB) || scoreB < 0 || scoreB > 99
      ) {
        nextErrors.scoreEquipe1 = 'Scores entre 0 et 99.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      if (isEdit) {
        await dispatch(updateMatch(id, form));
        navigate(`/matches/${id}`);
      } else {
        const newId = await dispatch(addMatch(form));
        navigate(`/matches/${newId}`);
      }
    } catch (error) {
      setSubmitError('L’enregistrement a échoué. Vérifiez les informations puis réessayez.');
    }
  };

  const groupedClubs = championships.map((league) => ({
    league,
    clubs: clubs
      .filter((club) => club.championnatId === league.id)
      .sort((a, b) => a.nom.localeCompare(b.nom)),
  })).filter((group) => group.clubs.length > 0);

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={isEdit ? 'Modifier le match' : 'Nouveau match'}
        title={isEdit ? <>Modifier <em>l’affiche.</em></> : <>Planifier un <em>match.</em></>}
        description={
          isEdit
            ? 'Ajustez les équipes, la date, le stade ou le résultat de la rencontre.'
            : 'Programmez une rencontre et préparez sa feuille de match.'
        }
        backTo={isEdit ? `/matches/${id}` : '/matches'}
        backLabel={isEdit ? 'Retour au match' : 'Tous les matchs'}
      />

      {submitError && <AlertBanner type="danger" onClose={() => setSubmitError('')}>{submitError}</AlertBanner>}

      <form className="form-layout" onSubmit={handleSubmit} noValidate>
        <div className="form-panel">
          <div className="form-panel__head">
            <span className="form-step">01</span>
            <div>
              <h2>L’affiche</h2>
              <p>Sélectionnez les deux clubs participants et la compétition associée.</p>
            </div>
          </div>

          <div className="match-team-fields">
            <div className="form-field match-team-field">
              <label htmlFor="match-team-a">Équipe à domicile <span>*</span></label>
              <div className="select-with-logo">
                {teamA && <ClubLogo club={teamA} size="sm" />}
                <select
                  id="match-team-a"
                  name="equipe1Id"
                  className={`form-select ${errors.equipe1Id ? 'is-invalid' : ''}`}
                  value={form.equipe1Id}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.equipe1Id)}
                >
                  <option value="">Sélectionner un club</option>
                  {groupedClubs.map((group) => (
                    <optgroup key={group.league.id} label={group.league.nom}>
                      {group.clubs.map((club) => (
                        <option key={club.id} value={club.id}>{club.nom}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {errors.equipe1Id && <p className="field-error">{errors.equipe1Id}</p>}
            </div>

            <span className="match-versus">VS</span>

            <div className="form-field match-team-field">
              <label htmlFor="match-team-b">Équipe à l’extérieur <span>*</span></label>
              <div className="select-with-logo">
                {teamB && <ClubLogo club={teamB} size="sm" />}
                <select
                  id="match-team-b"
                  name="equipe2Id"
                  className={`form-select ${errors.equipe2Id ? 'is-invalid' : ''}`}
                  value={form.equipe2Id}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.equipe2Id)}
                >
                  <option value="">Sélectionner un club</option>
                  {groupedClubs.map((group) => (
                    <optgroup key={group.league.id} label={group.league.nom}>
                      {group.clubs
                        .filter((club) => club.id !== form.equipe1Id)
                        .map((club) => (
                          <option key={club.id} value={club.id}>{club.nom}</option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {errors.equipe2Id && <p className="field-error">{errors.equipe2Id}</p>}
            </div>
          </div>

          <div className="match-league-hint">
            <i className="bi bi-info-circle" aria-hidden="true" />
            <span>
              {leagueA && leagueB && leagueA.id !== leagueB.id
                ? 'Les deux clubs viennent de championnats différents : cette rencontre ne comptera pas au classement.'
                : leagueA
                  ? `${leagueA.nom} · Saison ${leagueA.saison}. Les matchs terminés alimentent le classement.`
                  : 'Le championnat est déduit automatiquement des clubs sélectionnés.'}
            </span>
          </div>

          <div className="form-divider" />

          <div className="form-panel__head form-panel__head--compact">
            <span className="form-step">02</span>
            <div>
              <h2>Terrain & résultat</h2>
              <p>La date, le stade et le score de la rencontre.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="match-date">Date du match <span>*</span></label>
                <input
                  id="match-date"
                  name="date"
                  type="date"
                  min="2000-01-01"
                  className={`form-control ${errors.date ? 'is-invalid' : ''}`}
                  value={form.date}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.date)}
                />
                {errors.date ? <p className="field-error">{errors.date}</p> : <p className="field-hint">Aujourd’hui : {todayISO()}.</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="match-stadium">Stade <span>*</span></label>
                <input
                  id="match-stadium"
                  name="stade"
                  type="text"
                  className={`form-control ${errors.stade ? 'is-invalid' : ''}`}
                  placeholder="Ex. Stade Mohammed V"
                  value={form.stade}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.stade)}
                />
                {errors.stade && <p className="field-error">{errors.stade}</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="match-status">Statut <span>*</span></label>
                <select
                  id="match-status"
                  name="statut"
                  className="form-select"
                  value={form.statut}
                  onChange={updateField}
                >
                  <option value="Scheduled">Programmé</option>
                  <option value="Finished">Terminé</option>
                </select>
                {errors.statut && <p className="field-error">{errors.statut}</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label>Score</label>
                <div className={`score-inputs ${form.statut !== 'Finished' ? 'is-disabled' : ''}`}>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    name="scoreEquipe1"
                    className={`form-control ${errors.scoreEquipe1 ? 'is-invalid' : ''}`}
                    placeholder="0"
                    value={form.scoreEquipe1}
                    onChange={updateField}
                    disabled={form.statut !== 'Finished'}
                    aria-label="Score de l’équipe à domicile"
                  />
                  <span>—</span>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    name="scoreEquipe2"
                    className={`form-control ${errors.scoreEquipe1 ? 'is-invalid' : ''}`}
                    placeholder="0"
                    value={form.scoreEquipe2}
                    onChange={updateField}
                    disabled={form.statut !== 'Finished'}
                    aria-label="Score de l’équipe à l’extérieur"
                  />
                </div>
                {errors.scoreEquipe1 ? (
                  <p className="field-error">{errors.scoreEquipe1}</p>
                ) : (
                  <p className="field-hint">
                    {form.statut === 'Finished'
                      ? 'Renseignez le score final.'
                      : 'Les scores sont disponibles une fois le match terminé.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="form-panel__actions">
            <Link to={isEdit ? `/matches/${id}` : '/matches'} className="btn btn-ghost">Annuler</Link>
            <button type="submit" className="btn btn-hub" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Enregistrement…
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  {isEdit ? 'Enregistrer les modifications' : 'Créer le match'}
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="form-aside">
          <div className="form-preview-card form-preview-card--match">
            <div className="form-preview-card__banner">
              <span className="eyebrow eyebrow--light">Aperçu du match</span>
              <MatchStatusBadge statut={form.statut} />
            </div>
            <div className="match-preview-teams">
              <div>
                {teamA ? <ClubLogo club={teamA} size="md" /> : <span className="preview-placeholder"><i className="bi bi-shield" /></span>}
                <strong>{teamA?.nom || 'Équipe A'}</strong>
              </div>
              <span className="match-preview-vs">
                {form.statut === 'Finished' && form.scoreEquipe1 !== '' && form.scoreEquipe2 !== ''
                  ? `${form.scoreEquipe1} — ${form.scoreEquipe2}`
                  : 'VS'}
              </span>
              <div>
                {teamB ? <ClubLogo club={teamB} size="md" /> : <span className="preview-placeholder"><i className="bi bi-shield" /></span>}
                <strong>{teamB?.nom || 'Équipe B'}</strong>
              </div>
            </div>
            <ul className="match-preview-meta">
              <li><i className="bi bi-calendar3" aria-hidden="true" /> {form.date ? formatLongDate(form.date) : 'Date à définir'}</li>
              <li><i className="bi bi-geo-alt" aria-hidden="true" /> {form.stade || 'Stade à définir'}</li>
              <li><i className="bi bi-trophy" aria-hidden="true" /> {leagueA?.nom || 'Compétition à définir'}</li>
            </ul>
            <div className="form-preview-card__foot">
              <span><i className="bi bi-clock" aria-hidden="true" /> {form.statut === 'Finished' ? 'Terminé' : 'Programmé'}</span>
              <span><i className="bi bi-dribbble" aria-hidden="true" /> Football</span>
            </div>
          </div>

          <div className="form-tip">
            <i className="bi bi-lightbulb" aria-hidden="true" />
            <div>
              <strong>Bon à savoir</strong>
              <p>Un match peut être créé comme « Programmé » puis passé à « Terminé » depuis sa fiche pour saisir le score.</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
