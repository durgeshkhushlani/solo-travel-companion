// The only interests a Profile or Travel Plan can carry. A fixed list (tags) keeps matching
// exact: "trek", "Trekking" and "trekking!" can no longer mean three different things.
// The frontend keeps a copy with display labels in frontend/src/utils/interests.js.
export const INTERESTS = Object.freeze([
  'trekking',
  'camping',
  'adventure',
  'beaches',
  'food',
  'culture',
  'history',
  'photography',
  'wildlife',
  'road-trips',
  'backpacking',
  'nightlife',
  'wellness',
  'spirituality',
]);

export const MAX_INTERESTS = 5;
