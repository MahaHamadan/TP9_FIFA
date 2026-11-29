import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, sortMatchesByDate } from '../utils/football';

const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const pad = (value) => String(value).padStart(2, '0');
const toKey = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

export default function MatchCalendar({ matches = [], clubs = [] }) {
  const today = new Date();
  const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(null);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: firstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const monthMatches = sortMatchesByDate(
    matches.filter((match) => match.date?.startsWith(`${year}-${pad(month + 1)}`)),
  );
  const matchDaySet = new Set(monthMatches.map((match) => match.date));
  const selectedMatches = selectedDay
    ? monthMatches.filter((match) => match.date === selectedDay)
    : [];

  const changeMonth = (delta) => {
    setCursor(new Date(year, month + delta, 1));
    setSelectedDay(null);
  };

  const goToday = () => {
    setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDay(todayKey);
  };

  const clubName = (clubId) => clubs.find((club) => club.id === clubId)?.nom || 'Club';

  return (
    <section className="calendar-card">
      <div className="calendar-head">
        <div>
          <span className="eyebrow">Planning</span>
          <h3>{MONTHS[month]} {year}</h3>
        </div>
        <div className="calendar-nav">
          <button type="button" onClick={() => changeMonth(-1)} aria-label="Mois précédent">
            <i className="bi bi-chevron-left" aria-hidden="true" />
          </button>
          <button type="button" onClick={goToday} className="calendar-today">Auj.</button>
          <button type="button" onClick={() => changeMonth(1)} aria-label="Mois suivant">
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="calendar-grid calendar-grid--labels" aria-hidden="true">
        {WEEKDAYS.map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="calendar-grid">
        {cells.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} className="calendar-day calendar-day--empty" />;
          const key = toKey(year, month, day);
          const hasMatches = matchDaySet.has(key);
          return (
            <button
              key={key}
              type="button"
              className={[
                'calendar-day',
                key === todayKey ? 'is-today' : '',
                key === selectedDay ? 'is-selected' : '',
                hasMatches ? 'has-match' : '',
              ].join(' ')}
              onClick={() => setSelectedDay(key)}
              aria-pressed={key === selectedDay}
              aria-label={`${day} ${MONTHS[month]}${hasMatches ? ', match programmé' : ''}`}
            >
              {day}
              {hasMatches && <span className="calendar-dot" />}
            </button>
          );
        })}
      </div>

      <div className="calendar-legend">
        <span><i className="legend-dot legend-dot--match" /> Match</span>
        <span><i className="legend-dot legend-dot--today" /> Aujourd’hui</span>
      </div>

      <div className="calendar-selection">
        {!selectedDay && <p>Choisissez une date pour afficher les rencontres.</p>}
        {selectedDay && !selectedMatches.length && (
          <p><i className="bi bi-calendar-x" aria-hidden="true" /> Aucun match le {formatDate(selectedDay)}.</p>
        )}
        {selectedMatches.map((match) => (
          <Link key={match.id} to={`/matches/${match.id}`} className="calendar-match">
            <span className={`calendar-match__status ${match.statut === 'Finished' ? 'is-finished' : ''}`} />
            <span>
              <strong>{clubName(match.equipe1Id)} <em>vs</em> {clubName(match.equipe2Id)}</strong>
              <small>{match.stade}</small>
            </span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
