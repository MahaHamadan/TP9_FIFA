import React from 'react';

export default function LoadingScreen({ message = 'Chargement des données…', fullPage = false }) {
  return (
    <div className={`loading-screen ${fullPage ? 'loading-screen--full' : ''}`} role="status">
      <span className="loading-screen__ball" aria-hidden="true">
        <i className="bi bi-dribbble" />
      </span>
      <span>{message}</span>
    </div>
  );
}
