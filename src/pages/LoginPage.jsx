import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import AuthLayout from '../components/AuthLayout';
import AlertBanner from '../components/AlertBanner';
import { clearAuthError, loginUser } from '../redux/actions/authActions';
import { selectAuthError, selectAuthLoading } from '../redux/selectors';

const initialForm = { email: '', password: '' };

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const loading = useSelector(selectAuthLoading);
  const authError = useSelector(selectAuthError);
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
    if (!form.email.trim()) nextErrors.email = 'Renseignez votre adresse e-mail.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Cette adresse e-mail n’est pas valide.';
    }
    if (!form.password) nextErrors.password = 'Renseignez votre mot de passe.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    try {
      await dispatch(loginUser(form));
      const redirectTo = location.state?.from?.pathname || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setSubmitError(error.message);
    }
  };

  const fillDemoAccount = () => {
    setForm({ email: 'admin@footballhub.ma', password: 'admin123' });
    setErrors({});
    setSubmitError('');
    dispatch(clearAuthError());
  };

  return (
    <AuthLayout
      kicker="Espace administration"
      title="Bon retour sur le terrain."
      subtitle="Connectez-vous pour retrouver votre tableau de bord et vos compétitions."
    >
      {(submitError || authError) && (
        <AlertBanner type="danger" onClose={() => { dispatch(clearAuthError()); setSubmitError(''); }}>
          {submitError || authError}
        </AlertBanner>
      )}

      <form onSubmit={handleSubmit} noValidate className="auth-form">
        <div className="form-field">
          <label htmlFor="login-email">Adresse e-mail</label>
          <div className={`input-icon ${errors.email ? 'is-invalid' : ''}`}>
            <i className="bi bi-envelope" aria-hidden="true" />
            <input
              id="login-email"
              name="email"
              type="email"
              className="form-control"
              placeholder="vous@footballhub.ma"
              autoComplete="email"
              value={form.email}
              onChange={updateField}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
            />
          </div>
          {errors.email && <p className="field-error" id="login-email-error">{errors.email}</p>}
        </div>

        <div className="form-field">
          <div className="d-flex justify-content-between align-items-center">
            <label htmlFor="login-password">Mot de passe</label>
            <span className="field-hint">Démo : admin123</span>
          </div>
          <div className={`input-icon input-icon--action ${errors.password ? 'is-invalid' : ''}`}>
            <i className="bi bi-lock" aria-hidden="true" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              value={form.password}
              onChange={updateField}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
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
          {errors.password && <p className="field-error" id="login-password-error">{errors.password}</p>}
        </div>

        <button type="submit" className="btn btn-hub btn-lg w-100" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Connexion en cours…
            </>
          ) : (
            <>
              Se connecter <i className="bi bi-arrow-right" aria-hidden="true" />
            </>
          )}
        </button>

        <button type="button" className="btn btn-demo w-100" onClick={fillDemoAccount} disabled={loading}>
          <i className="bi bi-lightning-charge-fill" aria-hidden="true" /> Utiliser le compte de démonstration
        </button>
      </form>

      <div className="demo-credentials">
        <div>
          <span className="demo-credentials__icon"><i className="bi bi-person-badge" aria-hidden="true" /></span>
          <p>
            <strong>Compte test</strong>
            <span>admin@footballhub.ma</span>
          </p>
        </div>
        <span className="demo-credentials__password">admin123</span>
      </div>

      <p className="auth-switch">
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </AuthLayout>
  );
}
