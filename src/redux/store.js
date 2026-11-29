import { applyMiddleware, createStore } from 'redux';
import thunk from 'redux-thunk';
import rootReducer from './reducers/index.js';
import loggerMiddleware from '../middlewares/loggerMiddleware.js';

/**
 * Classic Redux store — no Redux Toolkit, no configureStore, no createSlice.
 * Thunk handles asynchronous actions; the custom logger reports every change.
 */
const store = createStore(rootReducer, applyMiddleware(thunk, loggerMiddleware));

export default store;
