import {
  ADD_PLAYER_REQUEST,
  ADD_PLAYER_SUCCESS,
  DELETE_PLAYER_REQUEST,
  DELETE_PLAYER_SUCCESS,
  UPDATE_PLAYER_REQUEST,
  UPDATE_PLAYER_SUCCESS,
} from '../actions/types.js';
import { initialPlayers } from '../initialData.js';

export const initialPlayerState = {
  items: initialPlayers,
  loading: false,
  error: null,
};

const playerReducer = (state = initialPlayerState, action) => {
  switch (action.type) {
    case ADD_PLAYER_REQUEST:
    case UPDATE_PLAYER_REQUEST:
    case DELETE_PLAYER_REQUEST:
      return { ...state, loading: true, error: null };

    case ADD_PLAYER_SUCCESS:
      return {
        ...state,
        items: [...state.items, action.payload],
        loading: false,
      };

    case UPDATE_PLAYER_SUCCESS:
      return {
        ...state,
        items: state.items.map((player) =>
          player.id === action.payload.id ? { ...player, ...action.payload } : player,
        ),
        loading: false,
      };

    case DELETE_PLAYER_SUCCESS:
      return {
        ...state,
        items: state.items.filter((player) => player.id !== action.payload),
        loading: false,
      };

    default:
      return state;
  }
};

export default playerReducer;
