import React from 'react';
import { getInitials, posteClass } from '../utils/football';

export default function PlayerAvatar({ player, size = 'md', className = '' }) {
  const tone = posteClass(player?.poste).replace('poste-pill ', '');
  return (
    <span
      className={`player-avatar player-avatar--${size} ${tone} ${className}`}
      aria-hidden="true"
    >
      <span>{getInitials(player?.nom || 'Joueur')}</span>
      {player?.numero !== undefined && (
        <small>{String(player.numero).padStart(2, '0')}</small>
      )}
    </span>
  );
}
