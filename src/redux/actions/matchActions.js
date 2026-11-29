import {
  ADD_MATCH_REQUEST,
  ADD_MATCH_SUCCESS,
  DELETE_MATCH_REQUEST,
  DELETE_MATCH_SUCCESS,
  UPDATE_MATCH_REQUEST,
  UPDATE_MATCH_SUCCESS,
} from './types.js';
import { cleanText, nextId, wait } from './actionUtils.js';

const normalizeMatch = (data) => {
  const isFinished = data.statut === 'Finished';
  return {
    equipe1Id: cleanText(data.equipe1Id),
    equipe2Id: cleanText(data.equipe2Id),
    date: cleanText(data.date),
    stade: cleanText(data.stade),
    statut: isFinished ? 'Finished' : 'Scheduled',
    scoreEquipe1: isFinished && data.scoreEquipe1 !== '' ? Number(data.scoreEquipe1) : null,
    scoreEquipe2: isFinished && data.scoreEquipe2 !== '' ? Number(data.scoreEquipe2) : null,
  };
};

export const addMatch = (data) => async (dispatch, getState) => {
  dispatch({ type: ADD_MATCH_REQUEST });
  await wait();
  const id = nextId('m', getState().matches.items);
  dispatch({
    type: ADD_MATCH_SUCCESS,
    payload: { id, ...normalizeMatch(data) },
  });
  return id;
};

export const updateMatch = (id, data) => async (dispatch) => {
  dispatch({ type: UPDATE_MATCH_REQUEST });
  await wait();
  dispatch({
    type: UPDATE_MATCH_SUCCESS,
    payload: { id, ...normalizeMatch(data) },
  });
  return id;
};

export const deleteMatch = (id) => async (dispatch) => {
  dispatch({ type: DELETE_MATCH_REQUEST });
  await wait(280);
  dispatch({ type: DELETE_MATCH_SUCCESS, payload: id });
  return id;
};
