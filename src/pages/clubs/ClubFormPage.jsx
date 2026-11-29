import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import AlertBanner from '../../components/AlertBanner';
import EntityNotFound from '../../components/EntityNotFound';
import ClubLogo from '../../components/ClubLogo';
import PlayerAvatar from '../../components/PlayerAvatar';
import { addClub, updateClub } from '../../redux/actions/clubActions';
import {
  selectChampionships,
  selectClubs,
  selectClubsLoading,
  selectPlayers,
} from '../../redux/selectors';
import { getClubPlayers } from '../../utils/football';

const defaultLogo = '/assets/clubs/default.svg';
const emptyForm = {
  nom: '',
  ville: '',
  logo: defaultLogo,
  championnatId: '',
};

export default function ClubFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const players = useSelector(selectPlayers);
  const loading = useSelector(selectClubsLoading);
  const club = clubs.find((item) => item.id === id);
  const isEdit = Boolean(id);

  const [form, setForm] = useState(
    club
      ? {
          nom: club.nom,
          ville: club.ville,
          logo: club.logo,
          championnatId: club.championnatId,
        }
      : {
          ...emptyForm,
          championnatId: championships[0]?.id || '',
        },
  );
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const roster = club ? getClubPlayers(players, club.id) : [];

  useEffect(() => {
    if (club) {
      setForm({
        nom: club.nom,
        ville: club.ville,
        logo: club.logo,
        championnatId: club.championnatId,
      });
    }
  }, [club?.id]);

  if (isEdit && !club) {
    return (
      <EntityNotFound
        icon="bi-shield"
        title="Club introuvable"
        message="Impossible de modifier un club qui n’existe pas."
        backTo="/clubs"
        backLabel="Retour aux clubs"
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
    if (form.nom.trim().length < 2) nextErrors.nom = 'Le nom du club doit contenir au moins 2 caractères.';
    if (form.ville.trim().length < 2) nextErrors.ville = 'Indiquez la ville du club.';
    if (!form.championnatId) nextErrors.championnatId = 'Sélectionnez un championnat.';
    if (!championships.some((league) => league.id === form.championnatId)) {
      nextErrors.championnatId = 'Le championnat sélectionné n’existe pas.';
    }
    if (form.logo && !/^(https?:\/\/|\/|data:image\/)/.test(form.logo.trim())) {
      nextErrors.logo = 'Utilisez une URL d’image commençant par http(s):// ou /assets/.';
    }
    const duplicate = clubs.find(
      (item) =>
        item.id !== id &&
        item.nom.trim().toLowerCase() === form.nom.trim().toLowerCase(),
    );
    if (duplicate) nextErrors.nom = 'Un club porte déjà ce nom.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      if (isEdit) {
        await dispatch(updateClub(id, form));
        navigate(`/clubs/${id}`);
      } else {
        const newId = await dispatch(addClub(form));
        navigate(`/clubs/${newId}`);
      }
    } catch (error) {
      setSubmitError('L’enregistrement a échoué. Vérifiez les informations puis réessayez.');
    }
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={isEdit ? 'Modifier le club' : 'Nouveau club'}
        title={isEdit ? <>Modifier <em>{club?.nom}.</em></> : <>Affilier un <em>club.</em></>}
        description={
          isEdit
            ? 'Mettez à jour l’identité du club et son championnat.'
            : 'Ajoutez un club à votre fédération et rattachez-le à une compétition.'
        }
        backTo={isEdit ? `/clubs/${id}` : '/clubs'}
        backLabel={isEdit ? 'Retour au club' : 'Tous les clubs'}
      />

      {submitError && <AlertBanner type="danger" onClose={() => setSubmitError('')}>{submitError}</AlertBanner>}

      <form className="form-layout" onSubmit={handleSubmit} noValidate>
        <div className="form-panel">
          <div className="form-panel__head">
            <span className="form-step">01</span>
            <div>
              <h2>Identité du club</h2>
              <p>L’écusson, la ville et la compétition d’affiliation.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="club-name">Nom du club <span>*</span></label>
                <input
                  id="club-name"
                  name="nom"
                  type="text"
                  className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                  placeholder="Ex. Raja Casablanca"
                  value={form.nom}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.nom)}
                />
                {errors.nom ? <p className="field-error">{errors.nom}</p> : <p className="field-hint">Nom officiel du club.</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="club-city">Ville <span>*</span></label>
                <input
                  id="club-city"
                  name="ville"
                  type="text"
                  className={`form-control ${errors.ville ? 'is-invalid' : ''}`}
                  placeholder="Ex. Casablanca"
                  value={form.ville}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.ville)}
                />
                {errors.ville && <p className="field-error">{errors.ville}</p>}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="club-league">Championnat <span>*</span></label>
                <select
                  id="club-league"
                  name="championnatId"
                  className={`form-select ${errors.championnatId ? 'is-invalid' : ''}`}
                  value={form.championnatId}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.championnatId)}
                >
                  <option value="">Sélectionner un championnat</option>
                  {championships.map((league) => (
                    <option key={league.id} value={league.id}>
                      {league.nom} — {league.saison}
                    </option>
                  ))}
                </select>
                {errors.championnatId ? (
                  <p className="field-error">{errors.championnatId}</p>
                ) : (
                  <p className="field-hint">Un club appartient à un seul championnat.</p>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="form-field">
                <label htmlFor="club-logo">URL de l’écusson</label>
                <div className="input-logo">
                  <span className="input-logo__preview">
                    <img
                      src={form.logo || defaultLogo}
                      alt="Aperçu de l’écusson"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = defaultLogo;
                      }}
                    />
                  </span>
                  <input
                    id="club-logo"
                    name="logo"
                    type="text"
                    className={`form-control ${errors.logo ? 'is-invalid' : ''}`}
                    placeholder="/assets/clubs/default.svg"
                    value={form.logo}
                    onChange={updateField}
                    aria-invalid={Boolean(errors.logo)}
                  />
                </div>
                {errors.logo ? <p className="field-error">{errors.logo}</p> : <p className="field-hint">URL locale ou distante d’une image carrée.</p>}
                <button
                  type="button"
                  className="link-button mt-2"
                  onClick={() => setForm((previous) => ({ ...previous, logo: defaultLogo }))}
                >
                  <i className="bi bi-arrow-counterclockwise" aria-hidden="true" /> Utiliser l’écusson par défaut
                </button>
              </div>
            </div>
          </div>

          {isEdit && (
            <div className="form-related">
              <div className="form-related__head">
                <span><i className="bi bi-people" aria-hidden="true" /> Effectif associé</span>
                <strong>{roster.length} joueur{roster.length > 1 ? 's' : ''}</strong>
              </div>
              {roster.length ? (
                <div className="form-related__players">
                  {roster.map((player) => (
                    <Link key={player.id} to={`/joueurs/${player.id}`} className="form-related__player">
                      <PlayerAvatar player={player} size="xs" />
                      <span>{player.nom}</span>
                      <small>{player.poste}</small>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-muted small mb-0">Aucun joueur n’est encore rattaché à ce club.</p>
              )}
              <p className="form-related__note">
                L’effectif se modifie depuis la fiche de chaque joueur. Les relations club-joueur sont conservées dans Redux.
              </p>
            </div>
          )}

          <div className="form-panel__actions">
            <Link to={isEdit ? `/clubs/${id}` : '/clubs'} className="btn btn-ghost">Annuler</Link>
            <button type="submit" className="btn btn-hub" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Enregistrement…
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  {isEdit ? 'Enregistrer les modifications' : 'Créer le club'}
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="form-aside">
          <div className="form-preview-card form-preview-card--club">
            <div className="form-preview-card__banner">
              <span className="eyebrow eyebrow--light">Aperçu du club</span>
              <i className="bi bi-shield-fill" aria-hidden="true" />
            </div>
            <div className="form-preview-card__body form-preview-card__body--club">
              <ClubLogo club={{ nom: form.nom || 'Nouveau club', logo: form.logo }} size="lg" />
              <div>
                <span className="form-preview-card__country">{form.ville || 'Ville'}</span>
                <h3>{form.nom || 'Nom du club'}</h3>
                <p>{championships.find((league) => league.id === form.championnatId)?.nom || 'Championnat à définir'}</p>
              </div>
            </div>
            <div className="form-preview-card__foot">
              <span><i className="bi bi-people" aria-hidden="true" /> Joueurs</span>
              <span><i className="bi bi-calendar3" aria-hidden="true" /> Matchs</span>
              <span><i className="bi bi-bar-chart" aria-hidden="true" /> Statistiques</span>
            </div>
          </div>

          <div className="form-tip">
            <i className="bi bi-info-circle" aria-hidden="true" />
            <div>
              <strong>Cohérence des données</strong>
              <p>Un club qui possède encore des joueurs ou des matchs ne peut pas être supprimé. Modifiez ou réaffectez d’abord son effectif.</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
