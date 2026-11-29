/** Shared helpers used by every thunk action. */

export const wait = (milliseconds = 320) =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

export const nextId = (prefix, collection = []) => {
  const usedIds = new Set(collection.map((item) => item.id));
  let index = collection.length + 1;
  while (usedIds.has(`${prefix}${index}`)) index += 1;
  return `${prefix}${index}`;
};

export const cleanText = (value = '') => String(value).trim();
