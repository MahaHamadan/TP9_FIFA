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
} from './types.js';
import { cleanText, nextId, wait } from './actionUtils.js';

/** Removes the demo password before a user object enters the active session. */
const toSafeUser = (user) => {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
};

export const clearAuthError = () => ({ type: CLEAR_AUTH_ERROR });

export const loginUser = ({ email, password }) => async (dispatch, getState) => {
  dispatch({ type: LOGIN_REQUEST });
  await wait(600);

  const normalizedEmail = cleanText(email).toLowerCase();
  const user = getState().auth.users.find(
    (candidate) =>
      candidate.email.toLowerCase() === normalizedEmail && candidate.password === password,
  );

  if (!user) {
    const message = 'E-mail ou mot de passe incorrect. Essayez le compte de démonstration.';
    dispatch({ type: LOGIN_FAILURE, payload: message });
    throw new Error(message);
  }

  const safeUser = toSafeUser(user);
  dispatch({ type: LOGIN_SUCCESS, payload: safeUser });
  return safeUser;
};

export const registerUser = ({ nom, email, password }) => async (dispatch, getState) => {
  dispatch({ type: REGISTER_REQUEST });
  await wait(650);

  const normalizedEmail = cleanText(email).toLowerCase();
  const users = getState().auth.users;
  const alreadyExists = users.some((user) => user.email.toLowerCase() === normalizedEmail);

  if (alreadyExists) {
    const message = 'Un compte utilise déjà cette adresse e-mail.';
    dispatch({ type: REGISTER_FAILURE, payload: message });
    throw new Error(message);
  }

  const user = {
    id: nextId('u', users),
    nom: cleanText(nom),
    email: normalizedEmail,
    password,
    role: 'Administrateur',
    favoriteClubIds: [],
    createdAt: new Date().toISOString(),
  };

  dispatch({ type: REGISTER_SUCCESS, payload: { user, safeUser: toSafeUser(user) } });
  return toSafeUser(user);
};

export const logoutUser = () => async (dispatch) => {
  await wait(180);
  dispatch({ type: LOGOUT });
};

export const toggleFavorite = (clubId) => ({
  type: TOGGLE_FAVORITE,
  payload: clubId,
});
