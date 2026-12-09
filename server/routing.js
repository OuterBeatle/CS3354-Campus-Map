'use strict';
// Owner: Part D (walking directions).
// Routing engine from P2 section 6.3. Per the team decision this is a small version
// that covers the main buildings (FR-10, FR-11).
//
// The shortest-path search (Dijkstra) and the compass-heading steps come from
// Arsh Heer's directions demo (CampusCompass_Demo/index.html, findShortestPath and
// compassDirection). Jay moved them here and changed them to work on latitude and
// longitude, so distances are in meters.
//
// Walkway file shape (server/data/walkways.json):
//   { "nodes": [ { "id": "ecss", "lat": 32.98616, "lng": -96.75036 } ],
//     "edges": [ { "from": "ecss", "to": "ecsn" } ] }
// A node whose id matches a place id is that building's entrance.

const fs = require('fs');

const EARTH_RADIUS_METERS = 6371000;
const WALKING_METERS_PER_MINUTE = 80; // about 3 mph

/** Reads the walkway graph. */
function loadWalkways(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  // "_note" in the file is a comment for people; only nodes and edges are used.
  return { nodes: raw.nodes || [], edges: raw.edges || [] };
}

/** Straight-line distance in meters between two { lat, lng } points (haversine). */
function distanceMeters(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

/** Compass direction from one point to the next (from Arsh's compassDirection). */
function compassDirection(from, to) {
  // Scale longitude so east-west and north-south steps compare fairly at this latitude.
  const dx = (to.lng - from.lng) * Math.cos((from.lat * Math.PI) / 180);
  const dy = to.lat - from.lat; // north is positive
  if (Math.abs(dx) > Math.abs(dy) * 1.5) return dx > 0 ? 'east' : 'west';
  if (Math.abs(dy) > Math.abs(dx) * 1.5) return dy > 0 ? 'north' : 'south';
  if (dx >= 0 && dy > 0) return 'northeast';
  if (dx >= 0) return 'southeast';
  if (dy > 0) return 'northwest';
  return 'southwest';
}

/** Turns the walkway lists into { nodeId: [{ node, distance }] }, skipping edges to unknown nodes. */
function buildGraph(walkways) {
  const nodes = new Map(walkways.nodes.map((node) => [node.id, node]));
  const graph = new Map([...nodes.keys()].map((id) => [id, []]));
  walkways.edges.forEach(({ from, to }) => {
    const a = nodes.get(from);
    const b = nodes.get(to);
    if (!a || !b || from === to) return;
    const distance = distanceMeters(a, b);
    graph.get(from).push({ node: to, distance });
    graph.get(to).push({ node: from, distance });
  });
  return { nodes, graph };
}

/** Dijkstra's shortest path (from Arsh's findShortestPath). Returns { nodes, distance } or null. */
function findShortestPath(graph, startId, endId) {
  const distances = new Map();
  const previous = new Map();
  const unvisited = new Set(graph.keys());
  graph.forEach((edges, id) => {
    distances.set(id, Infinity);
    previous.set(id, null);
  });
  distances.set(startId, 0);

  while (unvisited.size) {
    let current = null;
    unvisited.forEach((id) => {
      if (current === null || distances.get(id) < distances.get(current)) current = id;
    });
    if (distances.get(current) === Infinity) break;
    if (current === endId) break;
    unvisited.delete(current);

    graph.get(current).forEach(({ node, distance }) => {
      if (!unvisited.has(node)) return;
      const candidate = distances.get(current) + distance;
      if (candidate < distances.get(node)) {
        distances.set(node, candidate);
        previous.set(node, current);
      }
    });
  }

  if (distances.get(endId) === Infinity) return null;
  const path = [];
  for (let id = endId; id !== null; id = previous.get(id)) path.unshift(id);
  return { nodes: path, distance: distances.get(endId) };
}

/**
 * Finds the shortest walking route between two place ids (FR-10).
 * Returns { from, to, points: [[lat, lng], ...], distanceMeters, minutes, steps }
 * or null when either place isn't on the walkway network or nothing connects them (FR-11).
 *
 * @param {{nodes: Array<object>, edges: Array<object>}} walkways
 * @param {string} fromId
 * @param {string} toId
 * @param {Map<string, {name: string}>} [names]  place names for the step text
 */
function shortestRoute(walkways, fromId, toId, names = new Map()) {
  if (!walkways || !Array.isArray(walkways.nodes) || !Array.isArray(walkways.edges)) return null;
  const { nodes, graph } = buildGraph(walkways);
  if (!nodes.has(fromId) || !nodes.has(toId)) return null;

  const label = (id) => (names.get(id) ? names.get(id).name : id);
  const result = fromId === toId ? { nodes: [fromId], distance: 0 } : findShortestPath(graph, fromId, toId);
  if (!result) return null;

  const path = result.nodes.map((id) => nodes.get(id));
  const steps = [`Start at ${label(fromId)}.`];
  if (path.length === 1) {
    steps.push('You are already there.');
  } else {
    for (let i = 1; i < path.length; i++) {
      const target = i === path.length - 1 ? label(toId)
        : (names.get(path[i].id) ? names.get(path[i].id).name : path[i].name || 'the next walkway junction');
      const meters = Math.round(distanceMeters(path[i - 1], path[i]));
      steps.push(`Walk ${compassDirection(path[i - 1], path[i])} about ${meters} m toward ${target}.`);
    }
    steps.push(`Arrive at ${label(toId)}.`);
  }

  const meters = Math.round(result.distance);
  return {
    from: fromId,
    to: toId,
    points: path.map((node) => [node.lat, node.lng]),
    distanceMeters: meters,
    minutes: meters === 0 ? 0 : Math.max(1, Math.round(meters / WALKING_METERS_PER_MINUTE)),
    steps,
  };
}

module.exports = { loadWalkways, shortestRoute, distanceMeters, compassDirection, findShortestPath, buildGraph };
