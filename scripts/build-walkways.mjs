// Builds server/data/walkways.json from OpenStreetMap footpath data (Part D).
//
//   node scripts/build-walkways.mjs              downloads the paths from the Overpass API
//   node scripts/build-walkways.mjs osm.json     uses a saved Overpass answer instead
//
// What it does:
//   1. Keeps the walkable OSM ways (footways, sidewalks, crossings, steps, paths, building passages,
//      and roads as a fallback) inside the main-campus box, minus ways marked foot=no or private.
//   2. Keeps the largest connected network, so a route never starts on a stray path fragment.
//   3. Joins each place in places.json to the nearest point on that network (and to the nearest
//      path on each other side of the building), if it is within SNAP_METERS. Places further away (for example the Canyon Creek Heights housing, outside
//      the box) get no route, and the app shows the "no route found" message (FR-11).
//   2b. Joins path ends that stop within GAP_METERS of another path, and lets routes cross
//      pedestrian plazas in a straight line, since OSM often leaves small gaps.
//   4. Collapses the in-between points of each path into its edge ("via"), so the route search
//      only visits real junctions while the map line still follows every bend.
//
// Map data © OpenStreetMap contributors, available under the Open Database License (ODbL).
// The app credits OpenStreetMap on the page (FR-14).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'server/data/walkways.json');
const PLACES = path.join(ROOT, 'server/data/places.json');

// The main campus, roughly inside Loop Road. [south, west, north, east]
const BOX = [32.9835, -96.7560, 32.9925, -96.7430];
const SNAP_METERS = 100;
// A path that stops this close to another path is joined to it (small gaps in the map data).
const GAP_METERS = 12;
// A building is also joined to paths on its other sides when they are at most this much further away.
const DOOR_EXTRA_METERS = 50;
// Plazas are crossed in a straight line between their entrances when the entrances are this close.
const PLAZA_METERS = 250;
const HIGHWAYS = ['footway', 'path', 'pedestrian', 'steps', 'cycleway', 'living_street', 'corridor',
  'service', 'residential', 'unclassified', 'track', 'tertiary', 'secondary'];
// Walking along a road counts as a little longer than the same distance on a footpath,
// so routes prefer sidewalks and campus paths when they are about as short.
const COST = { service: 1.3, residential: 1.3, unclassified: 1.3, track: 1.3, tertiary: 2, secondary: 2 };

async function loadOsm(file) {
  if (file) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const [s, w, n, e] = BOX;
  const query = `[out:json][timeout:60];way["highway"~"^(${HIGHWAYS.join('|')})$"](${s},${w},${n},${e});out body;>;out skel qt;`;
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'campuscompass-class-project' },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!response.ok) throw new Error('Overpass answered ' + response.status);
  return response.json();
}

// Flat-earth meters around campus; plenty accurate over 1 km.
const LAT0 = (32.988 * Math.PI) / 180;
const toXY = (p) => ({ x: p.lng * 111320 * Math.cos(LAT0), y: p.lat * 110574 });
const meters = (a, b) => { const p = toXY(a); const q = toXY(b); return Math.hypot(p.x - q.x, p.y - q.y); };
const inBox = (p) => p.lat >= BOX[0] && p.lat <= BOX[2] && p.lng >= BOX[1] && p.lng <= BOX[3];
const round = (v) => Math.round(v * 1e6) / 1e6;

function walkable(tags) {
  if (!HIGHWAYS.includes(tags.highway)) return false;
  if (tags.foot === 'no') return false;
  if ((tags.access === 'private' || tags.access === 'no') && !['yes', 'designated', 'permissive'].includes(tags.foot)) return false;
  return true;
}

const osm = await loadOsm(process.argv[2]);
const points = new Map(); // node id -> { lat, lng }
osm.elements.filter((e) => e.type === 'node').forEach((n) => points.set('n' + n.id, { lat: n.lat, lng: n.lon }));

// 1. Walkable ways, cut into runs of points inside the box.
let ways = [];
osm.elements.filter((e) => e.type === 'way' && e.tags && walkable(e.tags)).forEach((way) => {
  let run = [];
  const flush = () => { if (run.length > 1) ways.push({ ids: run, name: way.tags.name || '', cost: COST[way.tags.highway] || 1 }); run = []; };
  way.nodes.forEach((id) => {
    const key = 'n' + id;
    if (points.has(key) && inBox(points.get(key))) run.push(key); else flush();
  });
  flush();
});

// 1b. Plazas (pedestrian areas): walk straight across between the points where paths meet the edge.
const insideRing = (pt, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]; const b = ring[j];
    if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
};
const wayCount = new Map();
ways.forEach((w) => new Set(w.ids).forEach((id) => wayCount.set(id, (wayCount.get(id) || 0) + 1)));
let plazaLinks = 0;
osm.elements.filter((e) => e.type === 'way' && e.tags && walkable(e.tags) && e.tags.area === 'yes').forEach((area) => {
  const ids = area.nodes.map((id) => 'n' + id).filter((id) => points.has(id));
  const ring = ids.map((id) => toXY(points.get(id)));
  const doors = [...new Set(ids)].filter((id) => wayCount.get(id) > 1);
  for (let i = 0; i < doors.length; i++) {
    for (let k = i + 1; k < doors.length; k++) {
      const a = toXY(points.get(doors[i])); const b = toXY(points.get(doors[k]));
      if (Math.hypot(a.x - b.x, a.y - b.y) > PLAZA_METERS) continue;
      const inside = [0.25, 0.5, 0.75].every((t) => insideRing({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }, ring));
      if (inside) { ways.push({ ids: [doors[i], doors[k]], name: area.tags.name || '', cost: 1 }); plazaLinks++; }
    }
  }
});

// 1c. Close small gaps: a path end that stops near another path is joined to the nearest point on it.
const endCount = new Map();
ways.forEach((w) => w.ids.forEach((id) => endCount.set(id, (endCount.get(id) || 0) + 1)));
const deadEnds = [];
ways.forEach((w, wi) => [w.ids[0], w.ids[w.ids.length - 1]].forEach((id) => { if (endCount.get(id) === 1) deadEnds.push({ id, wi }); }));
let gapLinks = 0;
let gapNumber = 0;
deadEnds.forEach(({ id, wi }) => {
  const p = toXY(points.get(id));
  let found = null;
  ways.forEach((way, k) => {
    if (k === wi) return;
    for (let i = 1; i < way.ids.length; i++) {
      const a = toXY(points.get(way.ids[i - 1])); const b = toXY(points.get(way.ids[i]));
      const dx = b.x - a.x; const dy = b.y - a.y; const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2)) : 0;
      const d = Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
      if (d <= GAP_METERS && (!found || d < found.d)) found = { d, k, i, t };
    }
  });
  if (!found) return;
  const way = ways[found.k];
  let joinId;
  if (found.t < 0.05) joinId = way.ids[found.i - 1];
  else if (found.t > 0.95) joinId = way.ids[found.i];
  else {
    const a = points.get(way.ids[found.i - 1]); const b = points.get(way.ids[found.i]);
    joinId = 'g' + (++gapNumber);
    points.set(joinId, { lat: a.lat + found.t * (b.lat - a.lat), lng: a.lng + found.t * (b.lng - a.lng) });
    way.ids.splice(found.i, 0, joinId);
  }
  if (joinId === id) return;
  ways.push({ ids: [id, joinId], name: '', cost: 1 });
  gapLinks++;
});

// 2. Largest connected network.
const neighbors = new Map();
const link = (a, b) => { (neighbors.get(a) || neighbors.set(a, []).get(a)).push(b); };
ways.forEach((w) => w.ids.forEach((id, i) => { if (i) { link(id, w.ids[i - 1]); link(w.ids[i - 1], id); } }));
const componentOf = new Map();
let best = { id: -1, size: 0 };
let next = 0;
for (const start of neighbors.keys()) {
  if (componentOf.has(start)) continue;
  const id = next++;
  const stack = [start];
  let size = 0;
  componentOf.set(start, id);
  while (stack.length) {
    const cur = stack.pop();
    size++;
    neighbors.get(cur).forEach((n) => { if (!componentOf.has(n)) { componentOf.set(n, id); stack.push(n); } });
  }
  if (size > best.size) best = { id, size };
}
ways = ways.filter((w) => componentOf.get(w.ids[0]) === best.id);

// 3. Join each place to the network. Buildings have doors on several sides, so a place is joined
//    to the nearest path in each direction (north, east, south, west) as long as that path is not
//    much further than the closest one. Footpaths are preferred over roads.
const raw = JSON.parse(fs.readFileSync(PLACES, 'utf8'));
const places = Array.isArray(raw) ? raw : raw.places;
const placeNodes = [];
const placeEdges = [];
const skipped = [];
const nearestInDirection = (place, quarter) => {
  const target = toXY(place);
  let found = null;
  ways.forEach((way, wi) => {
    for (let i = 1; i < way.ids.length; i++) {
      const a = toXY(points.get(way.ids[i - 1]));
      const b = toXY(points.get(way.ids[i]));
      const dx = b.x - a.x; const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((target.x - a.x) * dx + (target.y - a.y) * dy) / len2)) : 0;
      const px = a.x + t * dx - target.x; const py = a.y + t * dy - target.y;
      const d = Math.hypot(px, py);
      if (quarter !== null) {
        const angle = ((Math.atan2(px, py) * 180) / Math.PI + 360 + 45) % 360; // 0-90 north, 90-180 east, ...
        if (Math.floor(angle / 90) !== quarter) continue;
      }
      const score = d * way.cost;
      if (!found || score < found.score) found = { score, d, wi, i, t };
    }
  });
  return found;
};
const joinAt = (place, found) => {
  const way = ways[found.wi];
  if (found.t < 0.02) return way.ids[found.i - 1];
  if (found.t > 0.98) return way.ids[found.i];
  const a = points.get(way.ids[found.i - 1]);
  const b = points.get(way.ids[found.i]);
  const id = 'j-' + place.id + '-' + placeEdges.length;
  points.set(id, { lat: a.lat + found.t * (b.lat - a.lat), lng: a.lng + found.t * (b.lng - a.lng) });
  way.ids.splice(found.i, 0, id);
  return id;
};
places.forEach((place) => {
  const closest = nearestInDirection(place, null);
  if (!closest || closest.d > SNAP_METERS) { skipped.push(place.id); return; }
  placeNodes.push({ id: place.id, lat: place.lat, lng: place.lng });
  const joined = new Set();
  [0, 1, 2, 3].forEach((quarter) => {
    const found = nearestInDirection(place, quarter);
    if (!found || found.d > Math.min(SNAP_METERS, closest.d + DOOR_EXTRA_METERS)) return;
    const id = joinAt(place, found);
    if (joined.has(id)) return;
    joined.add(id);
    placeEdges.push({ from: place.id, to: id });
  });
});

// 4. Keep junctions (where paths meet or end, and where places join); fold the rest into "via".
const uses = new Map();
ways.forEach((w) => w.ids.forEach((id, i) => {
  const end = i === 0 || i === w.ids.length - 1;
  uses.set(id, (uses.get(id) || 0) + (end ? 2 : 1));
}));
placeEdges.forEach((e) => uses.set(e.to, (uses.get(e.to) || 0) + 2));
const isJunction = (id) => uses.get(id) >= 2;

const edges = [];
const seen = new Set();
ways.forEach((w) => {
  let from = w.ids[0];
  let via = [];
  for (let i = 1; i < w.ids.length; i++) {
    const id = w.ids[i];
    if (isJunction(id)) {
      const key = from < id ? from + '|' + id + '|' + via.length : id + '|' + from + '|' + via.length;
      if (from !== id && !seen.has(key)) {
        seen.add(key);
        const edge = { from, to: id };
        if (via.length) edge.via = via.map((p) => [round(p.lat), round(p.lng)]);
        if (w.name) edge.name = w.name;
        if (w.cost !== 1) edge.cost = w.cost;
        edges.push(edge);
      }
      from = id;
      via = [];
    } else {
      via.push(points.get(id));
    }
  }
});
placeEdges.forEach((e) => edges.push({ from: e.from, to: e.to }));

const used = new Set(edges.flatMap((e) => [e.from, e.to]));
const nodes = [
  ...placeNodes,
  ...[...used].filter((id) => !placeNodes.some((p) => p.id === id))
    .map((id) => ({ id, lat: round(points.get(id).lat), lng: round(points.get(id).lng) })),
];

const result = {
  _note: 'Generated by scripts/build-walkways.mjs from OpenStreetMap path data (© OpenStreetMap contributors, ODbL). ' +
    'Covers the main campus inside the box ' + BOX.join(', ') + ' (south, west, north, east). ' +
    'Each place joins the nearest mapped path within ' + SNAP_METERS + ' m. Places with no path that close: ' +
    (skipped.join(', ') || 'none') + '. Node ids starting with "n" are OpenStreetMap node numbers; "j-" nodes are where a place joins a path.',
  generated: new Date().toISOString().slice(0, 10),
  nodes,
  edges,
};
fs.writeFileSync(OUT, JSON.stringify(result) + '\n');
console.log(`Wrote ${path.relative(ROOT, OUT)}: ${nodes.length} nodes, ${edges.length} edges, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB. Joined ${gapLinks} small gaps and ${plazaLinks} plaza crossings. Places with no path nearby: ${skipped.join(', ') || 'none'}.`);
