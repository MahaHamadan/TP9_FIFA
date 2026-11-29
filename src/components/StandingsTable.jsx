import React from 'react';
import { Link } from 'react-router-dom';
import ClubLogo from './ClubLogo';

export default function StandingsTable({
  standings = [],
  compact = false,
  highlightClubId,
  limit,
}) {
  const rows = limit ? standings.slice(0, limit) : standings;

  if (!rows.length) {
    return (
      <div className="standings-empty">
        <i className="bi bi-table" aria-hidden="true" />
        <p>Le classement apparaîtra dès qu’un club sera affilié à ce championnat.</p>
      </div>
    );
  }

  return (
    <div className="table-responsive standings-wrap">
      <table className={`table standings-table ${compact ? 'standings-table--compact' : ''}`}>
        <thead>
          <tr>
            <th scope="col" className="standings-rank">#</th>
            <th scope="col">Club</th>
            <th scope="col" className="num">J</th>
            <th scope="col" className="num">G</th>
            <th scope="col" className="num">N</th>
            <th scope="col" className="num">P</th>
            <th scope="col" className="num hide-compact">BP</th>
            <th scope="col" className="num hide-compact">BC</th>
            <th scope="col" className="num">+/-</th>
            <th scope="col" className="num pts">Pts</th>
            {!compact && <th scope="col" className="standings-form">Forme</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isTop = row.rang <= 3;
            return (
              <tr
                key={row.clubId}
                className={highlightClubId === row.clubId ? 'is-highlighted' : ''}
              >
                <td>
                  <span className={`rank-pill ${isTop ? `rank-pill--${row.rang}` : ''}`}>
                    {row.rang}
                  </span>
                </td>
                <td>
                  <Link className="table-club" to={`/clubs/${row.clubId}`}>
                    <ClubLogo club={{ nom: row.nom, logo: row.logo }} size="xs" />
                    <span>{row.nom}</span>
                  </Link>
                </td>
                <td className="num">{row.joues}</td>
                <td className="num">{row.gagnes}</td>
                <td className="num">{row.nuls}</td>
                <td className="num">{row.perdus}</td>
                <td className="num hide-compact">{row.butsPour}</td>
                <td className="num hide-compact">{row.butsContre}</td>
                <td className={`num ${row.difference > 0 ? 'positive' : row.difference < 0 ? 'negative' : ''}`}>
                  {row.difference > 0 ? '+' : ''}
                  {row.difference}
                </td>
                <td className="num pts">{row.points}</td>
                {!compact && (
                  <td>
                    <span className="form-dots">
                      {row.forme.length ? (
                        row.forme.map((result, index) => (
                          <span
                            key={`${row.clubId}-${index}`}
                            className={`form-dot form-dot--${result.toLowerCase()}`}
                            title={result === 'W' ? 'Victoire' : result === 'D' ? 'Nul' : 'Défaite'}
                          >
                            {result}
                          </span>
                        ))
                      ) : (
                        <small className="text-muted">—</small>
                      )}
                    </span>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
