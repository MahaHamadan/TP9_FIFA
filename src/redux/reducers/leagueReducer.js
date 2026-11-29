import {
  ADD_LEAGUE_REQUEST,
  ADD_LEAGUE_SUCCESS,
  DELETE_LEAGUE_REQUEST,
  DELETE_LEAGUE_SUCCESS,
  UPDATE_LEAGUE_REQUEST,
  UPDATE_LEAGUE_SUCCESS,
} from '../actions/types.js';
import { initialChampionships } from '../initialData.js';

export const initialLeagueState = {
  items: initialChampionships,
  loading: false,
  error: null,
};

const leagueReducer = (state = initialLeagueState, action) => {
  switch (action.type) {
    case ADD_LEAGUE_REQUEST:
    case UPDATE_LEAGUE_REQUEST:
    case DELETE_LEAGUE_REQUEST:
      return { ...state, loading: true, error: null };

    case ADD_LEAGUE_SUCCESS:
      return {
        ...state,
        items: [...state.items, action.payload],
        loading: false,
      };

    case UPDATE_LEAGUE_SUCCESS:
      return {
        ...state,
        items: state.items.map((league) =>
          league.id === action.payload.id ? { ...league, ...action.payload } : league,
        ),
        loading: false,
      };

    case DELETE_LEAGUE_SUCCESS:
      return {
        ...state,
        items: state.items.filter((league) => league.id !== action.payload),
        loading: false,
      };

    default:
      return state;
  }
};

export default leagueReducer;
