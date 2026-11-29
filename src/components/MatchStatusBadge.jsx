import React from 'react';

export default function MatchStatusBadge({ statut, className = '' }) {
  const isFinished = statut === 'Finished';
  return (
    <span className={`match-status ${isFinished ? 'match-status--finished' : 'match-status--scheduled'} ${className}`}>
      <span className="match-status__dot" aria-hidden="true" />
      {isFinished ? 'Terminé' : 'Programmé'}
    </span>
  );
}
