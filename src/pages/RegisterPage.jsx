import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AuthLayout from '../components/AuthLayout';
import AlertBanner from '../components/AlertBanner';
import { clearAuthError, registerUser } from '../redux/actions/authActions';
import { selectAuthError, selectAuthLoading, selectUsers } from '../redux/selectors';

const initialForm = { nom: '', email: '', password: '', confirm: '' };

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector(selectAuthLoading);
  const authError = useSelector(selectAuthError);
  const users = useSelector(selectUsers);
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    dispatch(clearAuthError());
    return () => dispatch(clearAuthError());
  }, [dispatch]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    setSubmitError('');
  };

  const validate = () => {
    const nextErrors = {};
    const email = form.email.trim().toLowerCase();

    if (form.nom.trim().length < 3) nextErrors.nom = 'Saisissez votre nom complet (3 caractères minimum).';
    if (!email) nextErrors.email = 'Renseignez une adresse e-mail.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = 'Cette adresse e-mail n’est pas valide.';
    } else if (users.some((user) => user.email.toLowerCase() === email)) {
      nextErrors.email = 'Un compte utilise déjà cette adresse e-mail.';
    }
    if (!form.password) nextErrors.password = 'Choisissez un mot de passe.';
    else if (form.password.length < 6) nextErrors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    if (!form.confirm) nextErrors.confirm = 'Confirmez votre mot de passe.';
    else if (form.confirm !== form.password) nextErrors.confirm = 'Les deux mots de passe ne correspondent pas.';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      await dispatch(registerUser({
        nom: form.nom,
        email: form.email,
        password: form.password,
      }));
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  return (
    <AuthLayout
      kicker="Nouveau compte"
      title="Entrez dans le jeu."
      subtitle="Créez votre accès administrateur et commencez à gérer votre univers football."
    >
      {(submitError || authError) && (
        <AlertBanner type="danger" onClose={() => { dispatch(clearAuthError()); setSubmitError(''); }}>
          {submitError || authError}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="form-field">
          <label htmlFor="register-name">Nom complet</label>
          <div className={`input-icon ${errors.nom ? 'is-invalid' : ''}`}>
            <i className="bi bi-person" aria-hidden="true" />
            <input
              id="register-name"
              name="nom"
              type="text"
              className="form-control"
              placeholder="Ex. Youssef El Amrani"
              autoComplete="name"
              value={form.nom}
              onChange={updateField}
              aria-invalid={Boolean(errors.nom)}
            />
          </div>
          {errors.nom && <p className="field-error">{errors.nom}</p>}
        </div>

        <div className="form-field">
          <label htmlFor="register-email">Adresse e-mail</label>
          <div className={`input-icon ${errors.email ? 'is-invalid' : ''}`}>
            <i className="bi bi-envelope" aria-hidden="true" />
            <input
              id="register-email"
              name="email"
              type="email"
              className="form-control"
              placeholder="vous@exemple.ma"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              aria-invalid={Boolean(errors.email)}
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="row g-3">
          <div className="col-sm-6">
            <div className="form-field">
              <label htmlFor="register-password">Mot de passe</label>
              <div className={`input-icon input-icon--action ${errors.password ? 'is-invalid' : ''}`}>
                <i className="bi bi-lock" aria-hidden="true" />
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="6 caractères min."
                  autoComplete="new-password"
                  value={form.password}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.password)}
                />
                <button
                  type="button"
                  className="input-action"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password}</p>}
            </div>
          </div>
          <div className="col-sm-6">
            <div className="form-field">
              <label htmlFor="register-confirm">Confirmation</label>
              <div className={`input-icon ${errors.confirm ? 'is-invalid' : ''}`}>
                <i className="bi bi-shield-lock" aria-hidden="true" />
                <input
                  id="register-confirm"
                  name="confirm"
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Répétez le mot de passe"
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={updateField}
                  aria-invalid={Boolean(errors.confirm)}
                />
              </div>
              {errors.confirm && <p className="field-error">{errors.confirm}</p>}
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-hub btn-lg w-100" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Création du compte…
            </>
          ) : (
            <>
              Créer mon compte <i className="bi bi-arrow-right" aria-hidden="true" />
            </>
          )}
        </button>

        <div className="auth-assurance">
          <span><i className="bi bi-check2-circle" aria-hidden="true" /> Accès administrateur</span>
          <span><i className="bi bi-check2-circle" aria-hidden="true" /> Données locales</span>
          <span><i className="bi bi-check2-circle" aria-hidden="true" /> Sans carte bancaire</span>
        </div>
      </form>

      <p className="auth-switch">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}
