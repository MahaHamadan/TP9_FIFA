import React from 'react';

const fallbackLogo = '/assets/clubs/default.svg';

export default function ClubLogo({ club, size = 'md', className = '' }) {
  return (
    <span className={`club-logo club-logo--${size} ${className}`}>
      <img
        src={club?.logo || fallbackLogo}
        alt={club ? `Écusson de ${club.nom}` : 'Écusson de club'}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = fallbackLogo;
        }}
      />
    </span>
  );
}
