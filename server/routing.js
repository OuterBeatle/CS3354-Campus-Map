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
// Walkway file shape (server/data/walkways.json, made by scripts/build-walkways.mjs
// from OpenStreetMap paths):
//   { "nodes": [ { "id": "ecss", "lat": 32.98616, "lng": -96.75036 } ],
//     "edges": [ { "from": "ecss", "to": "n123", "via": [[lat, lng], ...], "name": "...", "cost": 1.3 } ] }
// A node whose id matches a place id is that building's entrance. "via" (optional) lists the
// bends of the path between the two junctions, so the map line follows the real path.
// "name" (optional) is the path or street name. "cost" (optional, default 1) makes an edge
// count as longer than it is, so routes prefer footpaths over walking along roads.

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

/** Length in meters of a line through a list of { lat, lng } points. */
function lineMeters(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distanceMeters(points[i - 1], points[i]);
  return total;
}

/**
 * Turns the walkway lists into { nodeId: [{ node, distance, edge }] }, skipping edges to unknown nodes.
 * "distance" is the search cost (meters times the edge's cost); edge.meters is the real length.
 */
function buildGraph(walkways) {
  const nodes = new Map(walkways.nodes.map((node) => [node.id, node]));
  const graph = new Map([...nodes.keys()].map((id) => [id, []]));
  walkways.edges.forEach(({ from, to, via, name, cost }) => {
    const a = nodes.get(from);
    const b = nodes.get(to);
    if (!a || !b || from === to) return;
    const bends = Array.isArray(via) ? via.map(([lat, lng]) => ({ lat, lng })) : [];
    const line = [a, ...bends, b];
    const meters = lineMeters(line);
    const distance = meters * (cost > 0 ? cost : 1);
    const edge = { from, to, line, meters, name: name || '' };
    graph.get(from).push({ node: to, distance, edge });
    graph.get(to).push({ node: from, distance, edge });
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

// Turns smaller than this (in degrees) count as "keep going" when grouping the route into steps.
const STRAIGHT_ENOUGH_DEGREES = 40;
// Pieces shorter than this are folded into the step before them rather than read out on their own.
const SHORT_PIECE_METERS = 25;

/** Compass bearing in degrees (0 = north, 90 = east) from one point to another. */
function bearing(from, to) {
  const dx = (to.lng - from.lng) * Math.cos((from.lat * Math.PI) / 180);
  const dy = to.lat - from.lat;
  return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
}

/** Smallest angle between two bearings, 0 to 180. */
function turnAngle(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

/**
 * Groups the route's edges into readable steps: a run of edges on the same named path, or heading
 * roughly the same way, becomes one step. Returns [{ start, end, meters, name, endId }].
 */
function groupIntoLegs(pieces) {
  const legs = [];
  pieces.forEach((piece) => {
    const last = legs[legs.length - 1];
    const sameName = Boolean(last && piece.name && piece.name === last.name);
    const sameWay = Boolean(last && turnAngle(bearing(last.start, last.end), bearing(piece.start, piece.end)) < STRAIGHT_ENOUGH_DEGREES);
    if (last && (sameName || sameWay || piece.meters < SHORT_PIECE_METERS)) {
      last.end = piece.end;
      last.endId = piece.endId;
      last.meters += piece.meters;
      if (!sameName) last.name = '';
    } else {
      legs.push({ ...piece });
    }
  });
  // A short first step (walking out to the path) is joined to the step after it.
  if (legs.length > 1 && legs[0].meters < SHORT_PIECE_METERS) {
    legs[1].start = legs[0].start;
    legs[1].meters += legs[0].meters;
    legs.shift();
  }
  return legs;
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

  // Walk the path edge by edge, keeping every bend for the map line.
  const start = nodes.get(fromId);
  const points = [[start.lat, start.lng]];
  const pieces = [];
  for (let i = 1; i < result.nodes.length; i++) {
    const fromNode = result.nodes[i - 1];
    const toNode = result.nodes[i];
    // The cheapest edge between the two junctions (the one the search used).
    const link = graph.get(fromNode)
      .filter((l) => l.node === toNode)
      .reduce((best, l) => (best && best.distance <= l.distance ? best : l), null);
    const line = link.edge.from === fromNode ? link.edge.line : [...link.edge.line].reverse();
    line.slice(1).forEach((p) => points.push([p.lat, p.lng]));
    pieces.push({ start: line[0], end: line[line.length - 1], meters: link.edge.meters, name: link.edge.name, endId: toNode });
  }

  const steps = [`Start at ${label(fromId)}.`];
  if (pieces.length === 0) {
    steps.push('You are already there.');
  } else {
    const legs = groupIntoLegs(pieces);
    legs.forEach((leg, i) => {
      const along = leg.name ? ` along ${leg.name}` : '';
      const toward = i === legs.length - 1 ? ` toward ${label(toId)}`
        : (names.get(leg.endId) ? ` toward ${names.get(leg.endId).name}` : '');
      steps.push(`Walk ${compassDirection(leg.start, leg.end)} about ${Math.round(leg.meters)} m${along}${toward}.`);
    });
    steps.push(`Arrive at ${label(toId)}.`);
  }

  const meters = Math.round(pieces.reduce((sum, p) => sum + p.meters, 0));
  return {
    from: fromId,
    to: toId,
    points,
    distanceMeters: meters,
    minutes: meters === 0 ? 0 : Math.max(1, Math.round(meters / WALKING_METERS_PER_MINUTE)),
    steps,
  };
}

module.exports = { loadWalkways, shortestRoute, distanceMeters, compassDirection, findShortestPath, buildGraph };
