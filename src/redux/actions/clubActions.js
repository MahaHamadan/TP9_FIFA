import {
  ADD_CLUB_REQUEST,
  ADD_CLUB_SUCCESS,
  DELETE_CLUB_REQUEST,
  DELETE_CLUB_SUCCESS,
  UPDATE_CLUB_REQUEST,
  UPDATE_CLUB_SUCCESS,
} from './types.js';
import { cleanText, nextId, wait } from './actionUtils.js';

const normalizeClub = (data) => ({
  nom: cleanText(data.nom),
  ville: cleanText(data.ville),
  logo: cleanText(data.logo) || '/assets/clubs/default.svg',
  championnatId: cleanText(data.championnatId),
});

export const addClub = (data) => async (dispatch, getState) => {
  dispatch({ type: ADD_CLUB_REQUEST });
  await wait();
  const id = nextId('c', getState().clubs.items);
  dispatch({
    type: ADD_CLUB_SUCCESS,
    payload: { id, ...normalizeClub(data) },
  });
  return id;
};

export const updateClub = (id, data) => async (dispatch) => {
  dispatch({ type: UPDATE_CLUB_REQUEST });
  await wait();
  dispatch({
    type: UPDATE_CLUB_SUCCESS,
    payload: { id, ...normalizeClub(data) },
  });
  return id;
};

export const deleteClub = (id) => async (dispatch, getState) => {
  const state = getState();
  const linkedPlayers = state.players.items.filter((player) => player.clubId === id);
  const linkedMatches = state.matches.items.filter(
    (match) => match.equipe1Id === id || match.equipe2Id === id,
  );

  if (linkedPlayers.length || linkedMatches.length) {
    throw new Error(
      'Ce club possède encore des joueurs ou des matchs. Supprimez ou réaffectez d’abord ces éléments.',
    );
  }

  dispatch({ type: DELETE_CLUB_REQUEST });
  await wait(280);
  dispatch({ type: DELETE_CLUB_SUCCESS, payload: id });
  return id;
};
