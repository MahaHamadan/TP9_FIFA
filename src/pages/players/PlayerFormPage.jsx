import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../../components/PageHeader';
import AlertBanner from '../../components/AlertBanner';
import EntityNotFound from '../../components/EntityNotFound';
import PlayerAvatar from '../../components/PlayerAvatar';
import ClubLogo from '../../components/ClubLogo';
import { addPlayer, updatePlayer } from '../../redux/actions/playerActions';
import {
  selectChampionships,
  selectClubs,
  selectPlayers,
  selectPlayersLoading,
} from '../../redux/selectors';
import { posteClass } from '../../utils/football';

const positions = ['Gardien', 'Défenseur', 'Milieu', 'Attaquant'];

const createEmptyForm = (clubId = '') => ({
  nom: '',
  age: '',
  poste: 'Milieu',
  numero: '',
  clubId,
  nationalite: '',
  buts: '0',
  passes: '0',
  matchsJoues: '0',
});

export default function PlayerFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const players = useSelector(selectPlayers);
  const clubs = useSelector(selectClubs);
  const championships = useSelector(selectChampionships);
  const loading = useSelector(selectPlayersLoading);
  const player = players.find((item) => item.id === id);
  const isEdit = Boolean(id);
  const preselectedClub = searchParams.get('clubId');

  const [form, setForm] = useState(() => {
    if (player) {
      return {
        nom: player.nom,
        age: String(player.age),
        poste: player.poste,
        numero: String(player.numero),
        clubId: player.clubId,
        nationalite: player.nationalite,
        buts: String(player.buts),
        passes: String(player.passes),
        matchsJoues: String(player.matchsJoues),
      };
    }
    return createEmptyForm(
      preselectedClub && clubs.some((club) => club.id === preselectedClub)
        ? preselectedClub
        : clubs[0]?.id || '',
    );
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (player) {
      setForm({
        nom: player.nom,
        age: String(player.age),
        poste: player.poste,
        numero: String(player.numero),
        clubId: player.clubId,
        nationalite: player.nationalite,
        buts: String(player.buts),
        passes: String(player.passes),
        matchsJoues: String(player.matchsJoues),
      });
    }
  }, [player?.id]);

  if (isEdit && !player) {
    return (
      <EntityNotFound
        icon="bi-person-x"
        title="Joueur introuvable"
        message="Impossible de modifier un joueur qui n’existe pas."
        backTo="/joueurs"
        backLabel="Retour aux joueurs"
      />
    );
  }

  const selectedClub = clubs.find((club) => club.id === form.clubId);
  const selectedLeague = championships.find((league) => league.id === selectedClub?.championnatId);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    const age = Number(form.age);
    const numero = Number(form.numero);
    const buts = Number(form.buts);
    const passes = Number(form.passes);
    const matchs = Number(form.matchsJoues);

    if (form.nom.trim().length < 2) nextErrors.nom = 'Le nom du joueur doit contenir au moins 2 caractères.';
    if (!form.age || !Number.isInteger(age) || age < 15 || age > 60) {
      nextErrors.age = 'L’âge doit être un entier compris entre 15 et 60 ans.';
    }
    if (!positions.includes(form.poste)) nextErrors.poste = 'Sélectionnez un poste valide.';
    if (!form.numero || !Number.isInteger(numero) || numero < 1 || numero > 99) {
      nextErrors.numero = 'Le numéro doit être un entier entre 1 et 99.';
    } else {
      const duplicateNumber = players.find(
        (item) =>
          item.id !== id &&
          item.clubId === form.clubId &&
          Number(item.numero) === numero,
      );
      if (duplicateNumber) {
        nextErrors.numero = `Le numéro ${numero} est déjà porté par ${duplicateNumber.nom} dans ce club.`;
      }
    }
    if (!form.clubId) nextErrors.clubId = 'Sélectionnez le club du joueur.';
    else if (!clubs.some((club) => club.id === form.clubId)) {
      nextErrors.clubId = 'Le club sélectionné n’existe pas.';
    }
    if (!Number.isInteger(buts) || buts < 0 || buts > 999) nextErrors.buts = 'Valeur invalide.';
    if (!Number.isInteger(passes) || passes < 0 || passes > 999) nextErrors.passes = 'Valeur invalide.';
    if (!Number.isInteger(matchs) || matchs < 0 || matchs > 999) nextErrors.matchsJoues = 'Valeur invalide.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      if (isEdit) {
        await dispatch(updatePlayer(id, form));
        navigate(`/joueurs/${id}`);
      } else {
        const newId = await dispatch(addPlayer(form));
        navigate(`/joueurs/${newId}`);
      }
    } catch (error) {
      setSubmitError('L’enregistrement a échoué. Vérifiez les informations puis réessayez.');
    }
  };

  return (
    <div className="management-page">
      <PageHeader
        eyebrow={isEdit ? 'Modifier le joueur' : 'Nouveau joueur'}
        title={isEdit ? <>Modifier <em>{player?.nom}.</em></> : <>Enregistrer un <em>joueur.</em></>}
        description={
          isEdit
            ? 'Actualisez la fiche du joueur, son club et ses statistiques.'
            : 'Ajoutez un joueur à un effectif et renseignez son profil sportif.'
        }
        backTo={isEdit ? `/joueurs/${id}` : '/joueurs'}
        backLabel={isEdit ? 'Retour au joueur' : 'Tous les joueurs'}
      />

      {submitError && <AlertBanner type="danger" onClose={() => setSubmitError('')}>{submitError}</AlertBanner>}

      <form className="form-layout" onSubmit={handleSubmit} noValidate>
        <div className="form-panel">
          <div className="form-panel__head">
            <span className="form-step">01</span>
            <div>
              <h2>Identité & affectation</h2>
              <p>Le joueur est automatiquement associé à l’effectif du club choisi.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-7">
              <div className="form-field">
                <label htmlFor="player-name">Nom complet <span>*</span></label>
                <input
                  id="player-name"
                  name="nom"
                  type="text"
                  className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                  placeholder="Ex. Achraf Hakimi"
                  value={form.nom}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.nom)}
                />
                {errors.nom && <p className="field-error">{errors.nom}</p>}
              </div>
            </div>

            <div className="col-md-5">
              <div className="form-field">
                <label htmlFor="player-nationality">Nationalité</label>
                <input
                  id="player-nationality"
                  name="nationalite"
                  type="text"
                  className="form-control"
                  placeholder="Ex. Maroc"
                  value={form.nationalite}
                  onChange={updateField}
                />
              </div>
            </div>

            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-age">Âge <span>*</span></label>
                <input
                  id="player-age"
                  name="age"
                  type="number"
                  min="15"
                  max="60"
                  className={`form-control ${errors.age ? 'is-invalid' : ''}`}
                  placeholder="24"
                  value={form.age}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.age)}
                />
                {errors.age ? <p className="field-error">{errors.age}</p> : <p className="field-hint">Entre 15 et 60 ans.</p>}
              </div>
            </div>

            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-position">Poste <span>*</span></label>
                <select
                  id="player-position"
                  name="poste"
                  className={`form-select ${errors.poste ? 'is-invalid' : ''}`}
                  value={form.poste}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.poste)}
                >
                  {positions.map((poste) => <option key={poste} value={poste}>{poste}</option>)}
                </select>
                {errors.poste && <p className="field-error">{errors.poste}</p>}
              </div>
            </div>

            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-number">Numéro de maillot <span>*</span></label>
                <input
                  id="player-number"
                  name="numero"
                  type="number"
                  min="1"
                  max="99"
                  className={`form-control ${errors.numero ? 'is-invalid' : ''}`}
                  placeholder="10"
                  value={form.numero}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.numero)}
                />
                {errors.numero ? <p className="field-error">{errors.numero}</p> : <p className="field-hint">Unique dans le club.</p>}
              </div>
            </div>

            <div className="col-12">
              <div className="form-field">
                <label htmlFor="player-club">Club <span>*</span></label>
                <div className="select-with-logo">
                  {selectedClub && <ClubLogo club={selectedClub} size="xs" />}
                  <select
                    id="player-club"
                    name="clubId"
                    className={`form-select ${errors.clubId ? 'is-invalid' : ''}`}
                    value={form.clubId}
                    onChange={updateField}
                    aria-invalid={Boolean(errors.clubId)}
                  >
                    <option value="">Sélectionner un club</option>
                    {[...clubs].sort((a, b) => a.nom.localeCompare(b.nom)).map((club) => (
                      <option key={club.id} value={club.id}>
                        {club.nom} — {club.ville}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.clubId ? (
                  <p className="field-error">{errors.clubId}</p>
                ) : (
                  <p className="field-hint">
                    {selectedLeague ? `${selectedLeague.nom} · Saison ${selectedLeague.saison}` : 'Le championnat est déduit du club.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="form-divider" />

          <div className="form-panel__head form-panel__head--compact">
            <span className="form-step">02</span>
            <div>
              <h2>Statistiques individuelles</h2>
              <p>Ces valeurs alimentent le classement des buteurs et les profils joueurs.</p>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-goals">Buts marqués</label>
                <input
                  id="player-goals"
                  name="buts"
                  type="number"
                  min="0"
                  className={`form-control ${errors.buts ? 'is-invalid' : ''}`}
                  value={form.buts}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.buts)}
                />
                {errors.buts && <p className="field-error">{errors.buts}</p>}
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-assists">Passes décisives</label>
                <input
                  id="player-assists"
                  name="passes"
                  type="number"
                  min="0"
                  className={`form-control ${errors.passes ? 'is-invalid' : ''}`}
                  value={form.passes}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.passes)}
                />
                {errors.passes && <p className="field-error">{errors.passes}</p>}
              </div>
            </div>
            <div className="col-md-4">
              <div className="form-field">
                <label htmlFor="player-appearances">Matchs joués</label>
                <input
                  id="player-appearances"
                  name="matchsJoues"
                  type="number"
                  min="0"
                  className={`form-control ${errors.matchsJoues ? 'is-invalid' : ''}`}
                  value={form.matchsJoues}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.matchsJoues)}
                />
                {errors.matchsJoues && <p className="field-error">{errors.matchsJoues}</p>}
              </div>
            </div>
          </div>

          <div className="form-panel__actions">
            <Link to={isEdit ? `/joueurs/${id}` : '/joueurs'} className="btn btn-ghost">Annuler</Link>
            <button type="submit" className="btn btn-hub" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Enregistrement…
                </>
              ) : (
                <>
                  <i className="bi bi-check2-circle" aria-hidden="true" />
                  {isEdit ? 'Enregistrer les modifications' : 'Créer le joueur'}
                </>
              )}
            </button>
          </div>
        </div>

        <aside className="form-aside">
          <div className="form-preview-card form-preview-card--player">
            <div className="form-preview-card__banner">
              <span className="eyebrow eyebrow--light">Aperçu du joueur</span>
              <i className="bi bi-person-badge-fill" aria-hidden="true" />
            </div>
            <div className="form-preview-card__body form-preview-card__body--player">
              <PlayerAvatar
                player={{
                  nom: form.nom || 'Nouveau joueur',
                  numero: form.numero || 0,
                  poste: form.poste,
                }}
                size="lg"
              />
              <div>
                <span className={posteClass(form.poste)}>{form.poste}</span>
                <h3>{form.nom || 'Nom du joueur'}</h3>
                <p>{selectedClub?.nom || 'Club à définir'}</p>
              </div>
            </div>
            <div className="player-preview-stats">
              <span><strong>{form.buts || 0}</strong><small>Buts</small></span>
              <span><strong>{form.passes || 0}</strong><small>Passes</small></span>
              <span><strong>{form.matchsJoues || 0}</strong><small>Matchs</small></span>
            </div>
            <div className="form-preview-card__foot">
              <span><i className="bi bi-hash" aria-hidden="true" /> {form.numero || '—'}</span>
              <span><i className="bi bi-geo" aria-hidden="true" /> {form.nationalite || 'Nationalité'}</span>
              <span><i className="bi bi-person" aria-hidden="true" /> {form.age || '—'} ans</span>
            </div>
          </div>

          <div className="form-tip">
            <i className="bi bi-info-circle" aria-hidden="true" />
            <div>
              <strong>Relations automatiques</strong>
              <p>Un joueur appartient à un seul club. Changer son club le retire automatiquement de l’effectif précédent.</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
