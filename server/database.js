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
const allowedCategories = new Set([
  'academic', 'dining', 'facilities', 'library', 'parking', 'residential',
]);
/**
 * Reads the place list from a JSON file and returns the records that pass validatePlace.
 * Skips invalid records and keeps the first valid record for each ID.
 */
function loadPlaces(filePath) {
  const placeRecords = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (!Array.isArray(placeRecords)) 
  {
    return [];
  }

const seenPlaceIds  = new Set();

return placeRecords.filter((place, index) => {
  const validation = validatePlace(place);
  
  if (!validation.ok) 
    {
    console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
    return false;
  }

  if (seenPlaceIds.has(place.id)) 
    {
    console.warn(`Skipping duplicate place ID: ${place.id}`);
    return false;
  }

  seenPlaceIds.add(place.id);
  return true;
});
}

/**
 * Checks one record against the agreed shape (QR-06).
 * Should return { ok: true } or { ok: false, reason: 'why it was rejected' }.
 * Reports the first validation problem so loadPlaces can log why it skipped the record.
 */
function validatePlace(place) 
{
  // Reject non-object entries before reading any place fields.
  if (place === null || typeof place !== 'object' || Array.isArray(place)) 
  {
    return { ok: false, reason: 'Place must be an object' };
  }
  
  if (place.lng === undefined) 
  {
    return { ok: false, reason: 'Missing longitude' };
  }
  
  if (!Number.isFinite(place.lat)) 
  {
    return { ok: false, reason: 'Missing or invalid latitude' };
  }
  
  if (!Number.isFinite(place.lng)) 
  {
    return { ok: false, reason: 'Missing or invalid longitude' };
  }
  
  if (typeof place.name !== 'string' || place.name.trim() === '') 
  {
    return { ok: false, reason: 'Missing or invalid name' };
  }
  
  if (typeof place.id !== 'string' || !/^[a-z0-9-]+$/.test(place.id)) 
  {
    return { ok: false, reason: 'Missing or invalid ID' };
  }
  
  if (!allowedCategories.has(place.category)) 
  {
    return { ok: false, reason: 'Missing or invalid category' };
  }
  return { ok: true };
}

module.exports = { loadPlaces, validatePlace };
