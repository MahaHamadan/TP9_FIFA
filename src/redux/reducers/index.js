import { combineReducers } from 'redux';
import authReducer from './authReducer.js';
import leagueReducer from './leagueReducer.js';
import clubReducer from './clubReducer.js';
import playerReducer from './playerReducer.js';
import matchReducer from './matchReducer.js';

const rootReducer = combineReducers({
  auth: authReducer,
  leagues: leagueReducer,
  clubs: clubReducer,
  players: playerReducer,
  matches: matchReducer,
});

export default rootReducer;
