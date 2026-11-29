import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import AlertBanner from '../../components/AlertBanner';
import EntityNotFound from '../../components/EntityNotFound';
import { addChampionship, updateChampionship } from '../../redux/actions/leagueActions';
import {
  selectChampionships,
  selectChampionshipsLoading,
} from '../../redux/selectors';
import { currentSeason } from '../../redux/initialData';

const countrySuggestions = [
  'Maroc', 'France', 'Espagne', 'Angleterre', 'Italie', 'Allemagne',
  'Portugal', 'Belgique', 'Pays-Bas', 'Turquie', 'Égypte', 'Tunisie',
  'Algérie', 'Arabie saoudite', 'États-Unis', 'Brésil', 'Argentine',
];

const emptyForm = {
  nom: '',
  pays: '',
  saison: currentSeason,
};

export default function ChampionshipFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectChampionshipsLoading);
  const league = championships.find((item) => item.id === id);
  const isEdit = Boolean(id);

  const [form, setForm] = useState(
    league
      ? { nom: league.nom, pays: league.pays, saison: league.saison }
      : emptyForm,
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (league) {
      setForm({ nom: league.nom, pays: league.pays, saison: league.saison });
    }
  }, [league?.id]);

  if (isEdit && !league) {
    return (
      <EntityNotFound
        icon="bi-trophy"
        title="Championnat introuvable"
        message="Impossible de modifier un championnat qui n’existe pas."
        backTo="/championnats"
        backLabel="Retour aux championnats"
      />
    );
  }

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (form.nom.trim().length < 2) nextErrors.nom = 'Le nom doit contenir au moins 2 caractères.';
    if (form.pays.trim().length < 2) nextErrors.pays = 'Indiquez le pays de la compétition.';
    if (!/^\d{4}\/\d{4}$/.test(form.saison.trim())) {
      nextErrors.saison = 'Utilisez le format saison « 2026/2027 ».';
    } else {
      const [start, end] = form.saison.split('/').map(Number);
      if (end !== start + 1) nextErrors.saison = 'La deuxième année doit suivre la première.';
    }

    const duplicate = championships.find(
      (item) =>
        item.id !== id &&
        item.nom.trim().toLowerCase() === form.nom.trim().toLowerCase() &&
        item.saison.trim() === form.saison.trim(),
    );
    if (duplicate) nextErrors.nom = 'Ce championnat existe déjà pour cette saison.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      if (isEdit) {
        await dispatch(updateChampionship(id, form));
        navigate(`/championnats/${id}`);
      } else {
        const newId = await dispatch(addChampionship(form));
        navigate(`/championnats/${newId}`);
      }
    } catch (error) {
      setSubmitError('L’enregistrement a échoué. Vérifiez les informations puis réessayez.');
    }
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={isEdit ? 'Modifier la compétition' : 'Nouvelle compétition'}
        title={isEdit ? <>Modifier <em>{league?.nom}.</em></> : <>Créer un <em>championnat.</em></>}
        description={
          isEdit
            ? 'Mettez à jour les informations officielles de la compétition.'
            : 'Ajoutez une nouvelle compétition au calendrier de la fédération.'
        }
        backTo={isEdit ? `/championnats/${id}` : '/championnats'}
        backLabel={isEdit ? 'Retour à la compétition' : 'Tous les championnats'}
      />

      {submitError && <AlertBanner type="danger" onClose={() => setSubmitError('')}>{submitError}</AlertBanner>}

      <form className="form-layout" onSubmit={handleSubmit} noValidate>
        <div className="form-panel">
          <div className="form-panel__head">
            <span className="form-step">01</span>
            <div>
              <h2>Informations de la compétition</h2>
              <p>Ces informations apparaissent sur la fiche publique du championnat.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="league-name">Nom du championnat <span>*</span></label>
                <input
                  id="league-name"
                  name="nom"
                  type="text"
                  className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                  placeholder="Ex. Botola Pro"
                  value={form.nom}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.nom)}
                />
                {errors.nom ? <p className="field-error">{errors.nom}</p> : <p className="field-hint">Nom officiel de la compétition.</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="league-country">Pays <span>*</span></label>
                <input
                  id="league-country"
                  name="pays"
                  type="text"
                  list="country-suggestions"
                  className={`form-control ${errors.pays ? 'is-invalid' : ''}`}
                  placeholder="Ex. Maroc"
                  value={form.pays}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.pays)}
                />
                <datalist id="country-suggestions">
                  {countrySuggestions.map((country) => <option key={country} value={country} />)}
                </datalist>
                {errors.pays && <p className="field-error">{errors.pays}</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="league-season">Saison sportive <span>*</span></label>
                <input
                  id="league-season"
                  name="saison"
                  type="text"
                  className={`form-control ${errors.saison ? 'is-invalid' : ''}`}
                  placeholder="2026/2027"
                  value={form.saison}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.saison)}
                />
                {errors.saison ? <p className="field-error">{errors.saison}</p> : <p className="field-hint">Format attendu : 2026/2027.</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label>Statut</label>
                <div className="static-field">
                  <span className="status-live"><span className="live-dot" /> Compétition active</span>
                  <small>Visible dans le classement et le calendrier.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="form-panel__actions">
            <Link to={isEdit ? `/championnats/${id}` : '/championnats'} className="btn btn-ghost">
              Annuler
            </Link>
            <button type="submit" className="btn btn-hub" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Enregistrement…
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  {isEdit ? 'Enregistrer les modifications' : 'Créer le championnat'}
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="form-aside">
          <div className="form-preview-card">
            <div className="form-preview-card__banner">
              <span className="eyebrow eyebrow--light">Aperçu en direct</span>
              <i className="bi bi-trophy-fill" aria-hidden="true" />
            </div>
            <div className="form-preview-card__body">
              <span className="form-preview-card__country">{form.pays || 'Pays'}</span>
              <h3>{form.nom || 'Nom du championnat'}</h3>
              <p>Saison {form.saison || 'à définir'}</p>
              <span className="status-live"><span className="live-dot" /> Compétition active</span>
            </div>
            <div className="form-preview-card__foot">
              <span><i className="bi bi-shield" aria-hidden="true" /> Clubs affiliés</span>
              <span><i className="bi bi-calendar3" aria-hidden="true" /> Calendrier</span>
              <span><i className="bi bi-bar-chart" aria-hidden="true" /> Classement</span>
            </div>
          </div>

          <div className="form-tip">
            <i className="bi bi-lightbulb" aria-hidden="true" />
            <div>
              <strong>Bon à savoir</strong>
              <p>Chaque club est affilié à un seul championnat. Le classement se calcule automatiquement à partir des matchs terminés.</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
