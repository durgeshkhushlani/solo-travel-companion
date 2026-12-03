// The fixed list of interests (tags). Values must match backend/src/domain/interests.js,
// which is what the API accepts; labels and emoji are only for display.
export const INTERESTS = [
  { value: 'trekking', label: 'Trekking', emoji: '🥾' },
  { value: 'camping', label: 'Camping', emoji: '⛺' },
  { value: 'adventure', label: 'Adventure', emoji: '🧗' },
  { value: 'beaches', label: 'Beaches', emoji: '🏖️' },
  { value: 'food', label: 'Food', emoji: '🍜' },
  { value: 'culture', label: 'Culture', emoji: '🎭' },
  { value: 'history', label: 'History', emoji: '🏛️' },
  { value: 'photography', label: 'Photography', emoji: '📸' },
  { value: 'wildlife', label: 'Wildlife', emoji: '🦁' },
  { value: 'road-trips', label: 'Road trips', emoji: '🚗' },
  { value: 'backpacking', label: 'Backpacking', emoji: '🎒' },
  { value: 'nightlife', label: 'Nightlife', emoji: '🪩' },
  { value: 'wellness', label: 'Wellness', emoji: '🧘' },
  { value: 'spirituality', label: 'Spirituality', emoji: '🕉️' },
];

export const MAX_INTERESTS = 5;

const byValue = Object.fromEntries(INTERESTS.map((i) => [i.value, i]));

// Unknown values (old free-text data) still display, just without an emoji.
export const interestLabel = (value) => byValue[value]?.label ?? value;
export const interestEmoji = (value) => byValue[value]?.emoji ?? '🏷️';
