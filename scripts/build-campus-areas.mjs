// Builds public/data/campus-areas.json: the outlines of UTD's buildings, parking lots,
// green space and water from OpenStreetMap, so the map can color them (like Arsh's prototype).
//
//   node scripts/build-campus-areas.mjs            asks the Overpass API (needs internet)
//   node scripts/build-campus-areas.mjs osm.json   uses a saved Overpass answer instead
//
// Map data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'data', 'campus-areas.json');
// South, west, north, east: a box around the campus. Only shapes inside UTD's own
// OpenStreetMap boundary (relation 7316239) are kept, and that boundary is saved too.
const BOX = [32.9775, -96.7600, 32.9975, -96.7405];
const UTD_RELATION = 7316239;

const GREEN_LEISURE = ['park', 'pitch', 'garden', 'track', 'sports_centre', 'dog_park', 'playground'];
const GREEN_LANDUSE = ['grass', 'meadow', 'recreation_ground', 'forest', 'village_green'];
const GREEN_NATURAL = ['wood', 'scrub', 'shrubbery', 'grassland'];

function kindOf(tags) {
  // Parking garages are tagged as buildings too; show them as parking.
  if (tags.amenity === 'parking' || tags.parking || tags.building === 'parking') return 'parking';
  if (tags.building) return 'building';
  if (tags.natural === 'water' || tags.water || tags.leisure === 'swimming_pool') return 'water';
  if (GREEN_LEISURE.includes(tags.leisure) || GREEN_LANDUSE.includes(tags.landuse) || GREEN_NATURAL.includes(tags.natural)) return 'green';
  return null;
}

async function loadOsm(file) {
  if (file) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const [s, w, n, e] = BOX;
  const bbox = s + ',' + w + ',' + n + ',' + e;
  // nwr-style: ways for simple outlines, relations for shapes made of several parts (ECS West, JSOM, ...).
  const filters = ['["building"]', '["amenity"="parking"]', '["leisure"]', '["landuse"]', '["natural"]'];
  const query = '[out:json][timeout:90];(' +
    filters.map((f) => 'way' + f + '(' + bbox + ');relation' + f + '(' + bbox + ');').join('') +
    'relation(' + UTD_RELATION + ');' +
    ');out geom;';
  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'CampusCompass class project' },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!response.ok) throw new Error('Overpass answered ' + response.status);
  return response.json();
}

const round = (x) => Math.round(x * 1e6) / 1e6;
const osm = await loadOsm(process.argv[2]);

// Join the boundary's outer pieces into closed rings.
function stitch(pieces) {
  const rings = [];
  const left = pieces.map((p) => p.slice());
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (left.length) {
    let ring = left.shift();
    let grew = true;
    while (!same(ring[0], ring[ring.length - 1]) && grew) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const p = left[i];
        const end = ring[ring.length - 1];
        if (same(end, p[0])) ring = ring.concat(p.slice(1));
        else if (same(end, p[p.length - 1])) ring = ring.concat(p.slice(0, -1).reverse());
        else continue;
        left.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (ring.length > 3) rings.push(ring);
  }
  return rings;
}

function inside(pt, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i];
    const [yj, xj] = ring[j];
    if ((yi > pt[0]) !== (yj > pt[0]) && pt[1] < ((xj - xi) * (pt[0] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

const utd = osm.elements.find((el) => el.type === 'relation' && el.id === UTD_RELATION);
if (!utd) throw new Error('The UTD boundary (relation ' + UTD_RELATION + ') was not in the answer');
const piecesFor = (role) => utd.members.filter((m) => m.type === 'way' && m.role === role && m.geometry)
  .map((m) => m.geometry.map((p) => [round(p.lat), round(p.lon)]));
const outer = stitch(piecesFor('outer'));
const holes = stitch(piecesFor('inner'));
const onCampus = (pts) => {
  const c = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  return outer.some((r) => inside(c, r)) && !holes.some((r) => inside(c, r));
};
// OpenStreetMap's UTD outline misses a few UTD places just past its edge (the permit lot north-east of
// Synergy Park North, the Waterview building, the Eco Hub). Keep those too: anything UTD runs, any
// university building, and any parking lot within NEAR_M metres of the outline.
const NEAR_M = 120;
const metres = (a, b) => Math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * Math.cos((a[0] * Math.PI) / 180));
const centre = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const nearCampus = (pts) => outer.some((r) => r.some((p) => metres(p, centre(pts)) < NEAR_M));
function keep(kind, tags, pts) {
  if (onCampus(pts)) return true;
  if (/Texas at Dallas|UT Dallas|UTD/.test(tags.operator || '')) return true;
  if (kind === 'building') return tags.building === 'university';
  return kind === 'parking' && nearCampus(pts);
}

const toPoints = (geometry) => geometry.map((p) => [round(p.lat), round(p.lon)]);
function shapesOf(el) {
  if (el.type === 'way') return Array.isArray(el.geometry) && el.geometry.length > 3 ? [{ points: toPoints(el.geometry) }] : [];
  if (el.type !== 'relation' || !Array.isArray(el.members)) return [];
  const ringsFor = (role) => stitch(el.members.filter((m) => m.type === 'way' && m.role === role && Array.isArray(m.geometry))
    .map((m) => toPoints(m.geometry)));
  const inners = ringsFor('inner');
  return ringsFor('outer').map((points) => {
    const holes = inners.filter((h) => inside(h[0], points));
    return holes.length ? { points, holes } : { points };
  });
}

const order = { green: 0, water: 1, parking: 2, building: 3 }; // buildings drawn last, on top
const areas = [];
osm.elements.forEach((el) => {
  if (!el.tags || el.id === UTD_RELATION) return;
  const kind = kindOf(el.tags);
  if (!kind) return;
  shapesOf(el).forEach((shape) => {
    if (keep(kind, el.tags, shape.points)) areas.push(Object.assign({ kind, name: el.tags.name || '' }, shape));
  });
});
areas.sort((a, b) => order[a.kind] - order[b.kind]);

const counts = {};
areas.forEach((a) => { counts[a.kind] = (counts[a.kind] || 0) + 1; });
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({
  _note: 'Made by scripts/build-campus-areas.mjs from OpenStreetMap. Map data (c) OpenStreetMap contributors, ODbL.',
  generated: new Date().toISOString().slice(0, 10),
  boundary: outer,
  areas,
}) + '\n');
console.log('Wrote', path.relative(ROOT, OUT), counts);
