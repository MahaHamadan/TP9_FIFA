/**
 * Manually written logger middleware — intentionally not redux-logger.
 * Every plain Redux action prints the previous state, the action and the next state.
 */
const loggerMiddleware = (store) => (next) => (action) => {
  if (typeof action === 'function') {
    // Thunk actions contain logic rather than a type. Their nested plain
    // actions are logged individually when the thunk dispatches them.
    console.groupCollapsed(
      '%c FOOTBALL HUB %c THUNK DISPATCHED ',
      'background:#b9ff3d;color:#041a12;font-weight:800;padding:2px 5px;border-radius:3px;',
      'background:#0b3d2c;color:#eafff2;padding:2px 5px;border-radius:3px;',
    );
    console.log('Thunk function:', action);
    console.groupEnd();
    return next(action);
  }

  const previousState = store.getState();
  const result = next(action);
  const nextState = store.getState();

  console.groupCollapsed(
    `%c FOOTBALL HUB %c ${action.type} `,
    'background:#b9ff3d;color:#041a12;font-weight:800;padding:2px 5px;border-radius:3px;',
    'background:#0b3d2c;color:#eafff2;padding:2px 5px;border-radius:3px;',
  );
  console.log('%cPrevious state', 'color:#8a9f95;font-weight:700;', previousState);
  console.log('%cDispatched action', 'color:#a7d900;font-weight:700;', action);
  console.log('%cNext state', 'color:#2f9e69;font-weight:700;', nextState);
  console.groupEnd();

  return result;
};

export default loggerMiddleware;
