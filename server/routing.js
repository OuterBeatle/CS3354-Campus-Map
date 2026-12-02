'use strict';
// Owner: Part D (walking directions).
// Routing engine from P2 section 6.3. Per the team decision this is a small version
// that covers a few main buildings (FR-10, FR-11).
//
// Suggested walkway file shape (server/data/walkways.json), Part D decides:
//   { "nodes": [ { "id": "ecss", "lat": 32.98, "lng": -96.75 } ],
//     "edges": [ { "from": "ecss", "to": "ecsn" } ] }

const fs = require('fs');

/** Reads the walkway graph. */
function loadWalkways(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return { nodes: raw.nodes || [], edges: raw.edges || [] };
}

/**
 * Finds the shortest walking route between two place ids.
 * Should return { points: [[lat, lng], ...], distanceMeters } or null when there is no route.
 * TODO (Part D)
 */
function shortestRoute(walkways, fromId, toId) { // eslint-disable-line no-unused-vars
  return null;
}

module.exports = { loadWalkways, shortestRoute };
