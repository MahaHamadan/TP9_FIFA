/**
 * Small, dependency-free helpers shared by the football pages.
 * They only compute values from data that already lives in Redux.
 */

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const formatDate = (value, options = {}) => {
  const date = parseDate(value);
  if (!date) return 'Date à définir';
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(date);
};

export const formatLongDate = (value) => {
  const date = parseDate(value);
  if (!date) return 'Date à définir';
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const formatShortDay = (value) => {
  const date = parseDate(value);
  if (!date) return { day: '--', month: '---', weekday: '---' };
  return {
    day: new Intl.DateTimeFormat('fr-FR', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('fr-FR', { month: 'short' }).format(date).replace('.', ''),
    weekday: new Intl.DateTimeFormat('fr-FR', { weekday: 'short' }).format(date).replace('.', ''),
  };
};

export const todayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const sortMatchesByDate = (matches = [], direction = 'asc') =>
  [...matches].sort((a, b) => {
    const first = new Date(`${a.date}T12:00:00`).getTime();
    const second = new Date(`${b.date}T12:00:00`).getTime();
    return direction === 'asc' ? first - second : second - first;
  });

export const isUpcoming = (match) => match?.statut === 'Scheduled';

export const getUpcomingMatches = (matches = []) =>
  sortMatchesByDate(matches.filter(isUpcoming));

export const getFinishedMatches = (matches = []) =>
  sortMatchesByDate(matches.filter((match) => match.statut === 'Finished'), 'desc');

export const getPlayersByClub = (players = [], clubId) =>
  players.filter((player) => player.clubId === clubId);

export const getClubPlayers = getPlayersByClub;

export const getClubsByChampionship = (clubs = [], championshipId) =>
  clubs.filter((club) => club.championnatId === championshipId);

export const getMatchesByChampionship = (matches = [], clubs = [], championshipId) => {
  const clubIds = new Set(
    clubs.filter((club) => club.championnatId === championshipId).map((club) => club.id),
  );
  return matches.filter(
    (match) => clubIds.has(match.equipe1Id) && clubIds.has(match.equipe2Id),
  );
};

export const getMatchesForClub = (matches = [], clubId) =>
  sortMatchesByDate(
    matches.filter((match) => match.equipe1Id === clubId || match.equipe2Id === clubId),
    'desc',
  );

export const getNextMatchForClub = (matches = [], clubId) =>
  getUpcomingMatches(matches).find(
    (match) => match.equipe1Id === clubId || match.equipe2Id === clubId,
  );

export const getClubResults = (matches = [], clubId) =>
  getFinishedMatches(matches).filter(
    (match) => match.equipe1Id === clubId || match.equipe2Id === clubId,
  );

export const getClubRecord = (matches = [], clubId) =>
  getClubResults(matches, clubId).reduce(
    (record, match) => {
      const isHome = match.equipe1Id === clubId;
      const scored = Number(isHome ? match.scoreEquipe1 : match.scoreEquipe2);
      const conceded = Number(isHome ? match.scoreEquipe2 : match.scoreEquipe1);
      if (scored > conceded) record.wins += 1;
      else if (scored === conceded) record.draws += 1;
      else record.losses += 1;
      record.scored += scored;
      record.conceded += conceded;
      return record;
    },
    { wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0 },
  );

/**
 * Builds a league table from finished matches only. This keeps every
 * standing calculation in sync with the match data stored in Redux.
 */
export const getStandings = (clubs = [], matches = [], championshipId) => {
  const leagueClubs = clubs.filter((club) => club.championnatId === championshipId);
  const rows = new Map(
    leagueClubs.map((club) => [
      club.id,
      {
        clubId: club.id,
        nom: club.nom,
        logo: club.logo,
        ville: club.ville,
        joues: 0,
        gagnes: 0,
        nuls: 0,
        perdus: 0,
        butsPour: 0,
        butsContre: 0,
        difference: 0,
        points: 0,
        forme: [],
      },
    ]),
  );

  const clubIds = new Set(leagueClubs.map((club) => club.id));
  const finished = matches
    .filter(
      (match) =>
        match.statut === 'Finished' &&
        clubIds.has(match.equipe1Id) &&
        clubIds.has(match.equipe2Id),
    )
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  finished.forEach((match) => {
    const home = rows.get(match.equipe1Id);
    const away = rows.get(match.equipe2Id);
    if (!home || !away) return;

    const homeScore = Number(match.scoreEquipe1);
    const awayScore = Number(match.scoreEquipe2);
    if (Number.isNaN(homeScore) || Number.isNaN(awayScore)) return;

    home.joues += 1;
    away.joues += 1;
    home.butsPour += homeScore;
    home.butsContre += awayScore;
    away.butsPour += awayScore;
    away.butsContre += homeScore;

    if (homeScore > awayScore) {
      home.gagnes += 1;
      home.points += 3;
      away.perdus += 1;
      home.forme.push('W');
      away.forme.push('L');
    } else if (homeScore < awayScore) {
      away.gagnes += 1;
      away.points += 3;
      home.perdus += 1;
      away.forme.push('W');
      home.forme.push('L');
    } else {
      home.nuls += 1;
      away.nuls += 1;
      home.points += 1;
      away.points += 1;
      home.forme.push('D');
      away.forme.push('D');
    }
  });

  return [...rows.values()]
    .map((row) => ({
      ...row,
      difference: row.butsPour - row.butsContre,
      forme: row.forme.slice(-5),
    }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        b.difference - a.difference ||
        b.butsPour - a.butsPour ||
        a.nom.localeCompare(b.nom),
    )
    .map((row, index) => ({ ...row, rang: index + 1 }));
};

export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export const posteClass = (poste = '') => {
  if (poste === 'Gardien') return 'poste-pill poste-pill--goalkeeper';
  if (poste === 'Défenseur') return 'poste-pill poste-pill--defender';
  if (poste === 'Milieu') return 'poste-pill poste-pill--midfielder';
  return 'poste-pill poste-pill--forward';
};

export const matchStatusLabel = (statut) =>
  statut === 'Finished' ? 'Terminé' : 'Programmé';

export const todayLabel = () =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

export const clampNumber = (value, min, max) => Math.min(Math.max(Number(value), min), max);

export const groupMatchesByDate = (matches = []) =>
  sortMatchesByDate(matches).reduce((groups, match) => {
    const key = match.date || 'Sans date';
    if (!groups[key]) groups[key] = [];
    groups[key].push(match);
    return groups;
  }, {});
