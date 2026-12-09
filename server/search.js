'use strict';
// Owner: Part C (search and filter). Written by Jay after Part C was left open.
// Search engine from P2 section 6.3. Search runs on the server (ADR-01).

const MAX_QUERY_LENGTH = 100;

// Same list as allowedCategories in server/database.js (Part B).
const CATEGORIES = ['academic', 'dining', 'facilities', 'library', 'parking', 'residential'];

// Messages the user sees for a search we can't run (QR-05, QAS-03).
const MESSAGES = {
  empty: 'Type a place name or keyword, or pick a category.',
  tooLong: `Searches can be at most ${MAX_QUERY_LENGTH} characters. Try a shorter name.`,
  noLetters: 'Searches need at least one letter or number, for example "library" or "ECSS".',
  badCategory: 'That category does not exist. Pick one from the list.',
  badType: 'Search with one word or phrase at a time.',
};

function normalize(text) {
  return String(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Checks a search request before it runs. Returns { ok: true, q, category } with cleaned
 * values, or { ok: false, error } with a message for the user (QR-05).
 *
 * @param {{q?: unknown, category?: unknown}} input  raw query-string values
 * @param {Iterable<string>} categories  the categories that exist
 */
function validateQuery({ q = '', category = '' } = {}, categories = CATEGORIES) {
  if (typeof q !== 'string' || typeof category !== 'string') {
    return { ok: false, error: MESSAGES.badType };
  }
  const cleanQ = q.replace(/\s+/g, ' ').trim();
  const cleanCategory = category.trim().toLowerCase();

  if (cleanQ.length > MAX_QUERY_LENGTH) return { ok: false, error: MESSAGES.tooLong };
  if (cleanQ !== '' && !/[\p{L}\p{N}]/u.test(cleanQ)) return { ok: false, error: MESSAGES.noLetters };
  if (cleanCategory !== '' && !new Set(categories).has(cleanCategory)) {
    return { ok: false, error: MESSAGES.badCategory };
  }
  if (cleanQ === '' && cleanCategory === '') return { ok: false, error: MESSAGES.empty };
  return { ok: true, q: cleanQ, category: cleanCategory };
}

/**
 * How well a place matches the query: 0 is best, Infinity is no match.
 * Exact code or name first, then names that start with the query, then
 * names that contain it, then keywords.
 */
function matchScore(place, query) {
  const name = normalize(place.name);
  const id = normalize(place.id || '');
  const keywords = Array.isArray(place.keywords) ? place.keywords.map(normalize) : [];

  if (id === query || name === query || keywords.includes(query)) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(query)) return 2;
  if (keywords.some((word) => word.startsWith(query))) return 3;
  if (keywords.some((word) => word.includes(query))) return 4;
  return Infinity;
}

/**
 * Returns the places that match a name/keyword query (FR-02, FR-03) and an optional
 * category (FR-06), best matches first. Case and extra spaces are ignored.
 * A blank query with a category lists that whole category, sorted by name.
 * Never throws on odd input (QR-05); it just returns [].
 *
 * @param {Array<object>} places
 * @param {{q?: string, category?: string}} options
 * @returns {Array<object>}
 */
function search(places, { q = '', category = '' } = {}) {
  if (!Array.isArray(places)) return [];
  const query = typeof q === 'string' ? normalize(q) : '';
  const wanted = typeof category === 'string' ? category.trim().toLowerCase() : '';
  if (query === '' && wanted === '') return [];

  return places
    .filter((place) => wanted === '' || place.category === wanted)
    .map((place) => ({ place, score: query === '' ? 0 : matchScore(place, query) }))
    .filter((entry) => entry.score !== Infinity)
    .sort((a, b) => a.score - b.score || a.place.name.localeCompare(b.place.name))
    .map((entry) => entry.place);
}

module.exports = { search, validateQuery, CATEGORIES, MESSAGES, MAX_QUERY_LENGTH };
