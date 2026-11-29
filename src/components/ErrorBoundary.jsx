import React from 'react';
import Brand from './Brand';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('Football Hub — unexpected UI error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page">
          <Brand light />
          <span className="error-page__icon">
            <i className="bi bi-exclamation-octagon" aria-hidden="true" />
          </span>
          <h1>Un problème est survenu</h1>
          <p>
            L’interface a rencontré une erreur inattendue. Vos données de démonstration restent
            dans le store Redux.
          </p>
          <div className="d-flex gap-3 flex-wrap justify-content-center">
            <button type="button" className="btn btn-hub" onClick={() => window.location.reload()}>
              <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Recharger la page
            </button>
            <a className="btn btn-outline-light" href="/">
              Retour à l’accueil
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
