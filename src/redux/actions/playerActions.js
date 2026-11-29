import {
  ADD_PLAYER_REQUEST,
  ADD_PLAYER_SUCCESS,
  DELETE_PLAYER_REQUEST,
  DELETE_PLAYER_SUCCESS,
  UPDATE_PLAYER_REQUEST,
  UPDATE_PLAYER_SUCCESS,
} from './types.js';
import { cleanText, nextId, wait } from './actionUtils.js';

const normalizePlayer = (data) => ({
  nom: cleanText(data.nom),
  age: Number(data.age),
  poste: cleanText(data.poste),
  numero: Number(data.numero),
  clubId: cleanText(data.clubId),
  nationalite: cleanText(data.nationalite) || 'Non renseignée',
  buts: Number(data.buts) || 0,
  passes: Number(data.passes) || 0,
  matchsJoues: Number(data.matchsJoues) || 0,
});

export const addPlayer = (data) => async (dispatch, getState) => {
  dispatch({ type: ADD_PLAYER_REQUEST });
  await wait();
  const id = nextId('p', getState().players.items);
  dispatch({
    type: ADD_PLAYER_SUCCESS,
    payload: { id, ...normalizePlayer(data) },
  });
  return id;
};

export const updatePlayer = (id, data) => async (dispatch) => {
  dispatch({ type: UPDATE_PLAYER_REQUEST });
  await wait();
  dispatch({
    type: UPDATE_PLAYER_SUCCESS,
    payload: { id, ...normalizePlayer(data) },
  });
  return id;
};

export const deletePlayer = (id) => async (dispatch) => {
  dispatch({ type: DELETE_PLAYER_REQUEST });
  await wait(280);
  dispatch({ type: DELETE_PLAYER_SUCCESS, payload: id });
  return id;
};
