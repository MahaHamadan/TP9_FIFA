import {
  ADD_MATCH_REQUEST,
  ADD_MATCH_SUCCESS,
  DELETE_MATCH_REQUEST,
  DELETE_MATCH_SUCCESS,
  UPDATE_MATCH_REQUEST,
  UPDATE_MATCH_SUCCESS,
} from '../actions/types.js';
import { initialMatches } from '../initialData.js';

export const initialMatchState = {
  items: initialMatches,
  loading: false,
  error: null,
};

const matchReducer = (state = initialMatchState, action) => {
  switch (action.type) {
    case ADD_MATCH_REQUEST:
    case UPDATE_MATCH_REQUEST:
    case DELETE_MATCH_REQUEST:
      return { ...state, loading: true, error: null };

    case ADD_MATCH_SUCCESS:
      return {
        ...state,
        items: [...state.items, action.payload],
        loading: false,
      };

    case UPDATE_MATCH_SUCCESS:
      return {
        ...state,
        items: state.items.map((match) =>
          match.id === action.payload.id ? { ...match, ...action.payload } : match,
        ),
        loading: false,
      };

    case DELETE_MATCH_SUCCESS:
      return {
        ...state,
        items: state.items.filter((match) => match.id !== action.payload),
        loading: false,
      };

    default:
      return state;
  }
};

export default matchReducer;
