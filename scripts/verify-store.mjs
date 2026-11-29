/**
 * Headless verification of the Redux store, thunks and football calculations.
 * Run with: npm run verify:store
 */
import { applyMiddleware, createStore } from 'redux';
import thunkImport from 'redux-thunk';
import rootReducer from '../src/redux/reducers/index.js';
import {
  loginUser,
  logoutUser,
  registerUser,
  toggleFavorite,
} from '../src/redux/actions/authActions.js';
import {
  addChampionship,
  deleteChampionship,
  updateChampionship,
} from '../src/redux/actions/leagueActions.js';
import { addClub, updateClub, deleteClub } from '../src/redux/actions/clubActions.js';
import { addPlayer, updatePlayer, deletePlayer } from '../src/redux/actions/playerActions.js';
import { addMatch, updateMatch, deleteMatch } from '../src/redux/actions/matchActions.js';
import { getStandings } from '../src/utils/football.js';

const thunk = typeof thunkImport === 'function' ? thunkImport : thunkImport.default;
const store = createStore(rootReducer, applyMiddleware(thunk));
const results = [];
let failures = 0;

const assert = (condition, message) => {
  if (condition) {
    results.push(`✓ ${message}`);
  } else {
    failures += 1;
    results.push(`✗ ${message}`);
  }
};

const run = async () => {
  const initial = store.getState();
  assert(initial.leagues.items.length >= 3, 'At least 3 championships are seeded');
  assert(initial.clubs.items.length >= 6, 'At least 6 clubs are seeded');
  assert(initial.players.items.length >= 12, 'At least 12 players are seeded');
  assert(initial.matches.items.length >= 5, 'At least 5 matches are seeded');
  assert(initial.auth.users.length >= 2, 'Demo users are available');

  const clubIds = new Set(initial.clubs.items.map((club) => club.id));
  const championshipIds = new Set(initial.leagues.items.map((league) => league.id));
  assert(
    initial.players.items.every((player) => clubIds.has(player.clubId)),
    'Every player is linked to an existing club',
  );
  assert(
    initial.clubs.items.every((club) => championshipIds.has(club.championnatId)),
    'Every club is linked to an existing championship',
  );
  assert(
    initial.matches.items.every(
      (match) =>
        clubIds.has(match.equipe1Id) &&
        clubIds.has(match.equipe2Id) &&
        match.equipe1Id !== match.equipe2Id,
    ),
    'Every match references two distinct existing clubs',
  );

  const standings = getStandings(initial.clubs.items, initial.matches.items, 'ch1');
  assert(standings.length === 4, 'Botola standings include four clubs');
  assert(standings[0]?.nom === 'Raja Casablanca', 'Raja leads the seeded Botola table');
  assert(standings[0]?.points === 6, 'Standings award three points per win');
  assert(
    standings.every((row, index) => row.rang === index + 1),
    'Standings ranks are sequential',
  );

  let blockedClubDelete = false;
  try {
    await store.dispatch(deleteClub('c1'));
  } catch {
    blockedClubDelete = true;
  }
  assert(blockedClubDelete, 'Clubs with players/matches cannot be deleted');

  let blockedLeagueDelete = false;
  try {
    await store.dispatch(deleteChampionship('ch1'));
  } catch {
    blockedLeagueDelete = true;
  }
  assert(blockedLeagueDelete, 'Championships with clubs cannot be deleted');

  const leagueId = await store.dispatch(addChampionship({
    nom: 'CAF Champions League',
    pays: 'Afrique',
    saison: '2026/2027',
  }));
  assert(Boolean(store.getState().leagues.items.find((item) => item.id === leagueId)), 'Add championship thunk works');

  await store.dispatch(updateChampionship(leagueId, {
    nom: 'CAF Champions League',
    pays: 'Afrique',
    saison: '2027/2028',
  }));
  assert(
    store.getState().leagues.items.find((item) => item.id === leagueId)?.saison === '2027/2028',
    'Update championship thunk works',
  );

  const clubId = await store.dispatch(addClub({
    nom: 'Test Athletic',
    ville: 'Rabat',
    logo: '/assets/clubs/default.svg',
    championnatId: leagueId,
  }));
  assert(store.getState().clubs.items.some((item) => item.id === clubId), 'Add club thunk works');

  await store.dispatch(updateClub(clubId, {
    nom: 'Test Athletic Club',
    ville: 'Rabat',
    logo: '/assets/clubs/default.svg',
    championnatId: leagueId,
  }));
  assert(
    store.getState().clubs.items.find((club) => club.id === clubId)?.nom === 'Test Athletic Club',
    'Update club thunk works',
  );

  const playerId = await store.dispatch(addPlayer({
    nom: 'Test Player',
    age: 22,
    poste: 'Milieu',
    numero: 24,
    clubId,
    nationalite: 'Maroc',
    buts: 2,
    passes: 3,
    matchsJoues: 5,
  }));
  assert(store.getState().players.items.some((player) => player.id === playerId), 'Add player thunk works');

  await store.dispatch(updatePlayer(playerId, {
    nom: 'Test Player',
    age: 23,
    poste: 'Attaquant',
    numero: 9,
    clubId,
    nationalite: 'Maroc',
    buts: 4,
    passes: 4,
    matchsJoues: 7,
  }));
  assert(
    store.getState().players.items.find((player) => player.id === playerId)?.buts === 4,
    'Update player thunk works',
  );

  const matchId = await store.dispatch(addMatch({
    equipe1Id: clubId,
    equipe2Id: 'c3',
    date: '2026-12-15',
    stade: 'Stade de Test',
    statut: 'Finished',
    scoreEquipe1: 2,
    scoreEquipe2: 0,
  }));
  assert(store.getState().matches.items.some((match) => match.id === matchId), 'Add match thunk works');

  await store.dispatch(updateMatch(matchId, {
    equipe1Id: clubId,
    equipe2Id: 'c3',
    date: '2026-12-15',
    stade: 'Stade de Test',
    statut: 'Finished',
    scoreEquipe1: 3,
    scoreEquipe2: 1,
  }));
  assert(
    store.getState().matches.items.find((match) => match.id === matchId)?.scoreEquipe1 === 3,
    'Update match score thunk works',
  );

  let loginFailed = false;
  try {
    await store.dispatch(loginUser({ email: 'admin@footballhub.ma', password: 'incorrect' }));
  } catch {
    loginFailed = true;
  }
  assert(loginFailed, 'Invalid credentials are rejected');
  assert(store.getState().auth.error, 'Authentication errors are stored in Redux');

  await store.dispatch(loginUser({ email: 'admin@footballhub.ma', password: 'admin123' }));
  assert(store.getState().auth.currentUser?.nom === 'Youssef El Amrani', 'Valid login succeeds');

  const beforeFavorites = store.getState().auth.currentUser.favoriteClubIds.length;
  store.dispatch(toggleFavorite('c2'));
  assert(
    store.getState().auth.currentUser.favoriteClubIds.length === beforeFavorites + 1,
    'Favorite club toggle is stored in Redux',
  );

  await store.dispatch(logoutUser());
  assert(store.getState().auth.currentUser === null, 'Logout clears the active session');

  const registered = await store.dispatch(registerUser({
    nom: 'Nouveau Testeur',
    email: 'nouveau@test.ma',
    password: 'secret123',
  }));
  assert(Boolean(registered), 'Registration succeeds and opens a session');
  assert(
    store.getState().auth.users.some((user) => user.email === 'nouveau@test.ma'),
    'Registered user is added to the Redux user list',
  );

  await store.dispatch(deleteMatch(matchId));
  assert(!store.getState().matches.items.some((match) => match.id === matchId), 'Delete match thunk works');
  await store.dispatch(deletePlayer(playerId));
  assert(!store.getState().players.items.some((player) => player.id === playerId), 'Delete player thunk works');
  await store.dispatch(deleteClub(clubId));
  assert(!store.getState().clubs.items.some((club) => club.id === clubId), 'Delete club thunk works');
  await store.dispatch(deleteChampionship(leagueId));
  assert(!store.getState().leagues.items.some((league) => league.id === leagueId), 'Delete championship thunk works');

  console.log('\nFootball Hub — Redux verification\n');
  results.forEach((line) => console.log(line));
  console.log(`\n${results.length - failures}/${results.length} checks passed.`);
  if (failures) process.exitCode = 1;
};

run().catch((error) => {
  console.error('Verification failed with an unexpected error:', error);
  process.exitCode = 1;
});
