import React from 'react';
import { Link } from 'react-router-dom';
import ClubLogo from './ClubLogo';
import PlayerAvatar from './PlayerAvatar';

export default function TopScorers({ players = [], clubs = [], limit = 5 }) {
  const ranked = [...players]
    .filter((player) => Number(player.buts) > 0)
    .sort((a, b) => Number(b.buts) - Number(a.buts) || Number(b.passes) - Number(a.passes))
    .slice(0, limit);

  if (!ranked.length) {
    return <p className="text-muted small mb-0">Aucun buteur enregistré pour le moment.</p>;
  }

  return (
    <ol className="scorers-list">
      {ranked.map((player, index) => {
        const club = clubs.find((item) => item.id === player.clubId);
        return (
          <li key={player.id} className="scorer-row">
            <span className={`scorer-rank ${index === 0 ? 'scorer-rank--first' : ''}`}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <Link to={`/joueurs/${player.id}`} className="scorer-player">
              <PlayerAvatar player={player} size="sm" />
              <span>
                <strong>{player.nom}</strong>
                <small>{club?.nom || 'Sans club'}</small>
              </span>
            </Link>
            {club && <ClubLogo club={club} size="xs" className="scorer-club-logo" />}
            <span className="scorer-goals">
              {player.buts}
              <small>buts</small>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
