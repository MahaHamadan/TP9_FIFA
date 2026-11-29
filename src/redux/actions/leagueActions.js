import {
  ADD_LEAGUE_REQUEST,
  ADD_LEAGUE_SUCCESS,
  DELETE_LEAGUE_REQUEST,
  DELETE_LEAGUE_SUCCESS,
  UPDATE_LEAGUE_REQUEST,
  UPDATE_LEAGUE_SUCCESS,
} from './types.js';
import { cleanText, nextId, wait } from './actionUtils.js';

const normalizeChampionship = (data) => ({
  nom: cleanText(data.nom),
  pays: cleanText(data.pays),
  saison: cleanText(data.saison),
});

export const addChampionship = (data) => async (dispatch, getState) => {
  dispatch({ type: ADD_LEAGUE_REQUEST });
  await wait();
  const id = nextId('ch', getState().leagues.items);
  dispatch({
    type: ADD_LEAGUE_SUCCESS,
    payload: { id, ...normalizeChampionship(data) },
  });
  return id;
};

export const updateChampionship = (id, data) => async (dispatch) => {
  dispatch({ type: UPDATE_LEAGUE_REQUEST });
  await wait();
  dispatch({
    type: UPDATE_LEAGUE_SUCCESS,
    payload: { id, ...normalizeChampionship(data) },
  });
  return id;
};

export const deleteChampionship = (id) => async (dispatch, getState) => {
  const state = getState();
  const linkedClubs = state.clubs.items.filter((club) => club.championnatId === id);
  const clubIds = new Set(linkedClubs.map((club) => club.id));
  const linkedMatches = state.matches.items.filter(
    (match) => clubIds.has(match.equipe1Id) || clubIds.has(match.equipe2Id),
  );

  if (linkedClubs.length || linkedMatches.length) {
    throw new Error(
      'Ce championnat possède encore des clubs ou des matchs. Réaffectez d’abord ces éléments.',
    );
  }

  dispatch({ type: DELETE_LEAGUE_REQUEST });
  await wait(280);
  dispatch({ type: DELETE_LEAGUE_SUCCESS, payload: id });
  return id;
};
