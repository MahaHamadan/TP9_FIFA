import {
  CLEAR_AUTH_ERROR,
  LOGIN_FAILURE,
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGOUT,
  REGISTER_FAILURE,
  REGISTER_REQUEST,
  REGISTER_SUCCESS,
  TOGGLE_FAVORITE,
} from '../actions/types.js';
import { initialUsers } from '../initialData.js';

export const initialAuthState = {
  users: initialUsers,
  currentUser: null,
  loading: false,
  error: null,
};

const authReducer = (state = initialAuthState, action) => {
  switch (action.type) {
    case LOGIN_REQUEST:
    case REGISTER_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case LOGIN_SUCCESS:
      return {
        ...state,
        currentUser: action.payload,
        loading: false,
        error: null,
      };

    case REGISTER_SUCCESS:
      return {
        ...state,
        users: [...state.users, action.payload.user],
        currentUser: action.payload.safeUser,
        loading: false,
        error: null,
      };

    case LOGIN_FAILURE:
    case REGISTER_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case CLEAR_AUTH_ERROR:
      return {
        ...state,
        error: null,
      };

    case LOGOUT:
      return {
        ...state,
        currentUser: null,
        loading: false,
        error: null,
      };

    case TOGGLE_FAVORITE: {
      if (!state.currentUser) return state;

      const clubId = action.payload;
      const currentFavorites = state.currentUser.favoriteClubIds || [];
      const isFavorite = currentFavorites.includes(clubId);
      const favoriteClubIds = isFavorite
        ? currentFavorites.filter((id) => id !== clubId)
        : [...currentFavorites, clubId];

      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          favoriteClubIds,
        },
        users: state.users.map((user) =>
          user.id === state.currentUser.id ? { ...user, favoriteClubIds } : user,
        ),
      };
    }

    default:
      return state;
  }
};

export default authReducer;
