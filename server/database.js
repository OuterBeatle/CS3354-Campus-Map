'use strict';
// Owner: Part B (campus data).
// Database interface from P2 section 6.3 and ADR-03. The other components get place
// data only through this file. Per the team decision, the "external data source" is
// a local JSON file (server/data/places.json) typed in from UTD's public campus map.
//
// Agreed place record (the details panel, search, and map all rely on it):
//   {
//     "id":          "ecss",              required, unique, lowercase letters/numbers/dashes
//     "name":        "Engineering and Computer Science South",   required
//     "category":    "academic",          required, one of the agreed categories
//     "lat":         32.9864,             required, number
//     "lng":         -96.7503,            required, number
//     "address":     "800 W Campbell Rd", optional
//     "description": "...",               optional
//     "keywords":    ["ECSS", "CS"]       optional, extra words search should match
//   }

const fs = require('fs');

/**
 * Reads the place list from a JSON file and returns the records that pass validatePlace.
 * TODO (Part B): reject bad entries using validatePlace and say which ones were dropped.
 */
function loadPlaces(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return Array.isArray(raw) ? raw : [];
}

/**
 * Checks one record against the agreed shape (QR-06).
 * Should return { ok: true } or { ok: false, reason: 'why it was rejected' }.
 * TODO (Part B)
 */
function validatePlace(place) { // eslint-disable-line no-unused-vars
  throw new Error('validatePlace is not written yet (Part B)');
}

module.exports = { loadPlaces, validatePlace };
