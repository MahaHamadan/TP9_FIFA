import {
  ADD_CLUB_REQUEST,
  ADD_CLUB_SUCCESS,
  DELETE_CLUB_REQUEST,
  DELETE_CLUB_SUCCESS,
  UPDATE_CLUB_REQUEST,
  UPDATE_CLUB_SUCCESS,
} from '../actions/types.js';
import { initialClubs } from '../initialData.js';

export const initialClubState = {
  items: initialClubs,
  loading: false,
  error: null,
};

const clubReducer = (state = initialClubState, action) => {
  switch (action.type) {
    case ADD_CLUB_REQUEST:
    case UPDATE_CLUB_REQUEST:
    case DELETE_CLUB_REQUEST:
      return { ...state, loading: true, error: null };

    case ADD_CLUB_SUCCESS:
      return {
        ...state,
        items: [...state.items, action.payload],
        loading: false,
      };

    case UPDATE_CLUB_SUCCESS:
      return {
        ...state,
        items: state.items.map((club) =>
          club.id === action.payload.id ? { ...club, ...action.payload } : club,
        ),
        loading: false,
      };

    case DELETE_CLUB_SUCCESS:
      return {
        ...state,
        items: state.items.filter((club) => club.id !== action.payload),
        loading: false,
      };

    default:
      return state;
  }
};

export default clubReducer;
