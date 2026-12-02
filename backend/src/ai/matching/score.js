// Companion Matching score: a weighted blend of three signals, each already 0..1.
export const SIMILARITY_WEIGHT = 0.5;
export const INTEREST_WEIGHT = 0.3;
export const OVERLAP_WEIGHT = 0.2;

// Cosine can be negative; opposite meaning is no better than unrelated, so clamp at 0.
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);

// `sharedInterests` is the jaccard ratio. `overlap` is the dateOverlap ratio, or null when the
// other side has no trip dates to compare: the remaining weights are then rescaled to sum to 1.
export function scoreMatch({ similarity, sharedInterests, overlap = null }) {
  const parts = [
    [SIMILARITY_WEIGHT, clamp01(similarity)],
    [INTEREST_WEIGHT, clamp01(sharedInterests)],
  ];
  if (overlap !== null) parts.push([OVERLAP_WEIGHT, clamp01(overlap)]);
  const totalWeight = parts.reduce((sum, [weight]) => sum + weight, 0);
  return parts.reduce((sum, [weight, value]) => sum + weight * value, 0) / totalWeight;
}

const SIMILAR_PROFILE_FROM = 0.75;

// "road-trips" reads better as "road trips"; two or more join as "a and b" / "a, b and c".
function interestPhrase(names) {
  const readable = names.map((name) => name.replace(/-/g, ' '));
  if (readable.length <= 1) return readable[0] ?? '';
  return `${readable.slice(0, -1).join(', ')} and ${readable.at(-1)}`;
}

// Same item, same wording on every request; different items get different wording.
const pick = (templates, seed) => {
  const hash = [...String(seed)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return templates[hash % templates.length];
};

// Wording per audience. `plan`: a Travel Plan recommended to a User ("Recommended for You").
// `user`: a traveler suggested to a Host (Best Match).
const WORDING = {
  plan: {
    interests: [
      (i) => `Because you like ${i}`,
      (i) => `You showed interest in ${i}`,
      (i) => `Right up your street: ${i}`,
      (i) => `Made for fans of ${i}`,
    ],
    overlap: ['Fits the dates you already have', 'Lines up with your calendar'],
    overlapExtra: ', and it fits your dates',
    similar: ['Feels like your kind of trip', 'Similar vibe to your other picks'],
    fallback: ['Worth a look', 'Something fresh to explore'],
  },
  user: {
    interests: [
      (i) => `Also into ${i}`,
      (i) => `Loves ${i} too`,
      (i) => `Shares your passion for ${i}`,
      (i) => `Fellow fan of ${i}`,
    ],
    overlap: ['Free around the same dates', 'Their trips overlap with yours'],
    overlapExtra: ', and their dates fit',
    similar: ['Travels a lot like you do', 'Similar travel style'],
    fallback: ['Worth a look', 'Could be a good fit'],
  },
};

// The short Match Reason shown with a recommendation or Best Match, e.g. "Because you like food".
// `sharedInterests` is the list of shared names; `overlapDays` may be 0 or missing; `seed`
// (usually the item id) picks one of several wordings so a list does not read the same line by line.
export function matchReason({
  similarity = 0,
  sharedInterests = [],
  overlapDays = 0,
  audience = 'plan',
  seed = '',
}) {
  const words = WORDING[audience] ?? WORDING.plan;
  if (sharedInterests.length > 0) {
    const line = pick(words.interests, seed)(interestPhrase(sharedInterests));
    return overlapDays > 0 ? `${line}${words.overlapExtra}` : line;
  }
  if (overlapDays > 0) return pick(words.overlap, seed);
  if (similarity >= SIMILAR_PROFILE_FROM) return pick(words.similar, seed);
  return pick(words.fallback, seed);
}
