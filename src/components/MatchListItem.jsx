import React from 'react';
import { Link } from 'react-router-dom';
import ClubLogo from './ClubLogo';
import MatchStatusBadge from './MatchStatusBadge';
import { formatShortDay } from '../utils/football';

export default function MatchListItem({ match, clubs = [], showCompetition = false, championships = [] }) {
  const clubA = clubs.find((club) => club.id === match.equipe1Id);
  const clubB = clubs.find((club) => club.id === match.equipe2Id);
  const league = championships.find((item) => item.id === clubA?.championnatId);
  const day = formatShortDay(match.date);
  const isFinished = match.statut === 'Finished';

  return (
    <Link to={`/matches/${match.id}`} className={`match-list-item ${isFinished ? 'is-finished' : ''}`}>
      <span className="match-list-item__date">
        <small>{day.weekday}</small>
        <strong>{day.day}</strong>
        <small>{day.month}</small>
      </span>

      <span className="match-list-item__body">
        <span className="match-list-item__team">
          <ClubLogo club={clubA} size="xs" />
          <span>
            <strong>{clubA?.nom || 'Équipe à définir'}</strong>
            <small>Domicile</small>
          </span>
        </span>
        <span className="match-list-item__team">
          <ClubLogo club={clubB} size="xs" />
          <span>
            <strong>{clubB?.nom || 'Équipe à définir'}</strong>
            <small>Extérieur</small>
          </span>
        </span>
      </span>

      <span className="match-list-item__score">
        {isFinished ? (
          <strong>{match.scoreEquipe1} <em>—</em> {match.scoreEquipe2}</strong>
        ) : (
          <span className="match-list-item__vs">VS</span>
        )}
        <MatchStatusBadge statut={match.statut} />
      </span>

      <span className="match-list-item__meta">
        {showCompetition && <small className="match-list-item__league">{league?.nom || 'Match'}</small>}
        <small><i className="bi bi-geo-alt" aria-hidden="true" /> {match.stade}</small>
      </span>

      <i className="bi bi-chevron-right match-list-item__arrow" aria-hidden="true" />
    </Link>
  );
}
