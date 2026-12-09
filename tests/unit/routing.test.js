// Owner: Part D. Tests for the shortest-path code moved from Arsh's demo into server/routing.js.

const path = require('path');
const request = require('supertest');
const { loadWalkways, shortestRoute, distanceMeters, compassDirection } = require('../../server/routing');
const { createApp } = require('../../server/app');
const realPlaces = require('../../server/data/places.json');

const realWalkways = loadWalkways(path.join(__dirname, '../../server/data/walkways.json'));

// A square A-B-C-D plus a long diagonal A-C, and an island E.
const square = {
  nodes: [
    { id: 'a', lat: 32.9860, lng: -96.7500 },
    { id: 'b', lat: 32.9870, lng: -96.7500 },
    { id: 'c', lat: 32.9870, lng: -96.7490 },
    { id: 'd', lat: 32.9860, lng: -96.7490 },
    { id: 'e', lat: 32.9900, lng: -96.7400 },
  ],
  edges: [
    { from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }, { from: 'd', to: 'a' },
    { from: 'a', to: 'c' },
  ],
};

describe('server/routing.js', () => {
  test('finds the shortest route between two connected buildings (FR-10)', () => {
    const route = shortestRoute(square, 'a', 'c');
    expect(route.points).toEqual([[32.9860, -96.7500], [32.9870, -96.7490]]); // the diagonal, not around the square
    const around = distanceMeters(square.nodes[0], square.nodes[1]) + distanceMeters(square.nodes[1], square.nodes[2]);
    expect(route.distanceMeters).toBeLessThan(around);
    expect(route.minutes).toBeGreaterThanOrEqual(1);
    expect(route.steps[0]).toBe('Start at a.');
    expect(route.steps[route.steps.length - 1]).toBe('Arrive at c.');
  });

  test('goes the long way round when the short edge is missing', () => {
    const noDiagonal = { nodes: square.nodes, edges: square.edges.slice(0, 4) };
    expect(shortestRoute(noDiagonal, 'a', 'c').points).toHaveLength(3);
  });

  test('returns null when there is no path (FR-11)', () => {
    expect(shortestRoute(square, 'a', 'e')).toBeNull();
  });

  test('returns null for an unknown place id', () => {
    expect(shortestRoute(square, 'a', 'nowhere')).toBeNull();
    expect(shortestRoute(square, 'nowhere', 'a')).toBeNull();
    expect(shortestRoute(null, 'a', 'b')).toBeNull();
  });

  test('a route from a place to itself is just that place', () => {
    const route = shortestRoute(square, 'b', 'b');
    expect(route.points).toEqual([[32.9870, -96.7500]]);
    expect(route.distanceMeters).toBe(0);
    expect(route.minutes).toBe(0);
  });

  test('ignores edges that point at missing nodes', () => {
    const broken = { nodes: square.nodes, edges: [...square.edges, { from: 'a', to: 'ghost' }, { from: 'b', to: 'b' }] };
    expect(shortestRoute(broken, 'a', 'c')).not.toBeNull();
  });

  test('uses place names in the steps when given', () => {
    const names = new Map([['a', { name: 'Alpha Hall' }], ['c', { name: 'Charlie Center' }]]);
    const route = shortestRoute(square, 'a', 'c', names);
    expect(route.steps[0]).toBe('Start at Alpha Hall.');
    expect(route.steps[1]).toMatch(/^Walk northeast about \d+ m toward Charlie Center\.$/);
  });

  test('distanceMeters is about right (0.001 degrees of latitude is about 111 m)', () => {
    expect(distanceMeters({ lat: 32.986, lng: -96.75 }, { lat: 32.987, lng: -96.75 })).toBeCloseTo(111.2, 0);
  });

  test.each([
    [{ lat: 0, lng: 0 }, { lat: 1, lng: 0 }, 'north'],
    [{ lat: 1, lng: 0 }, { lat: 0, lng: 0 }, 'south'],
    [{ lat: 0, lng: 0 }, { lat: 0, lng: 1 }, 'east'],
    [{ lat: 0, lng: 1 }, { lat: 0, lng: 0 }, 'west'],
    [{ lat: 0, lng: 0 }, { lat: 1, lng: 1 }, 'northeast'],
    [{ lat: 1, lng: 0 }, { lat: 0, lng: 1 }, 'southeast'],
    [{ lat: 0, lng: 1 }, { lat: 1, lng: 0 }, 'northwest'],
    [{ lat: 1, lng: 1 }, { lat: 0, lng: 0 }, 'southwest'],
  ])('compassDirection %j to %j is %s', (from, to, expected) => {
    expect(compassDirection(from, to)).toBe(expected);
  });

  test('the real walkway file connects the main buildings and every node is a real point', () => {
    const placeIds = new Set(realPlaces.map((p) => p.id));
    const nodeIds = new Set(realWalkways.nodes.map((n) => n.id));
    realWalkways.edges.forEach((e) => {
      expect(nodeIds.has(e.from)).toBe(true);
      expect(nodeIds.has(e.to)).toBe(true);
    });
    realWalkways.nodes.forEach((n) => {
      expect(n.lat).toBeGreaterThan(32.97);
      expect(n.lat).toBeLessThan(33.0);
      expect(n.lng).toBeGreaterThan(-96.76);
      expect(n.lng).toBeLessThan(-96.74);
    });
    const buildings = realWalkways.nodes.filter((n) => placeIds.has(n.id)).map((n) => n.id);
    expect(buildings.length).toBeGreaterThanOrEqual(5);
    buildings.forEach((id) => expect(shortestRoute(realWalkways, buildings[0], id)).not.toBeNull());
  });

  test('loadWalkways fills in missing lists', () => {
    const fs = require('fs');
    const os = require('os');
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'walk-')), 'w.json');
    fs.writeFileSync(file, '{}');
    expect(loadWalkways(file)).toEqual({ nodes: [], edges: [] });
  });

  // A bent path from p to q (via two bends), a shortcut road p-q that costs double, and a named
  // path q-r-s that keeps the same name, so it should read as one step.
  const bent = {
    nodes: [
      { id: 'p', lat: 32.9860, lng: -96.7500 },
      { id: 'q', lat: 32.9870, lng: -96.7500 },
      { id: 'r', lat: 32.9870, lng: -96.7490 },
      { id: 's', lat: 32.9880, lng: -96.7480 },
    ],
    edges: [
      { from: 'p', to: 'q', via: [[32.9862, -96.7502], [32.9868, -96.7502]] },
      { from: 'p', to: 'q', cost: 2 },
      { from: 'q', to: 'r', name: 'Main Mall' },
      { from: 'r', to: 's', name: 'Main Mall' },
    ],
  };

  test('the line follows the bends of a path, and the distance counts them', () => {
    const route = shortestRoute({ nodes: bent.nodes, edges: [bent.edges[0]] }, 'p', 'q');
    expect(route.points).toEqual([[32.9860, -96.7500], [32.9862, -96.7502], [32.9868, -96.7502], [32.9870, -96.7500]]);
    expect(route.distanceMeters).toBeGreaterThan(Math.round(distanceMeters(bent.nodes[0], bent.nodes[1])));
  });

  test('a road with a higher cost is only used when it saves enough distance', () => {
    // The bent path is a little longer than the straight road, but the road counts double.
    expect(shortestRoute(bent, 'p', 'q').points).toHaveLength(4);
    const cheapRoad = { nodes: bent.nodes, edges: [bent.edges[0], { from: 'p', to: 'q', cost: 1 }] };
    expect(shortestRoute(cheapRoad, 'p', 'q').points).toHaveLength(2);
  });

  test('a run of edges on the same named path is one step', () => {
    const route = shortestRoute(bent, 'q', 's');
    expect(route.steps).toHaveLength(3);
    expect(route.steps[1]).toMatch(/^Walk east about \d+ m along Main Mall toward s\.$/);
  });

  test('a turn starts a new step, and a short first piece joins the next step', () => {
    const turn = {
      nodes: [
        { id: 'a', lat: 32.98600, lng: -96.75000 },
        { id: 'b', lat: 32.98610, lng: -96.75000 }, // about 11 m north: too short to read out
        { id: 'c', lat: 32.98610, lng: -96.74800 }, // then about 190 m east
        { id: 'd', lat: 32.98800, lng: -96.74800 }, // then about 210 m north
      ],
      edges: [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }],
    };
    const names = new Map([['c', { name: 'the Plaza' }]]);
    const route = shortestRoute(turn, 'a', 'd', names);
    expect(route.steps).toHaveLength(4);
    expect(route.steps[1]).toMatch(/^Walk east about \d+ m toward the Plaza\.$/);
    expect(route.steps[2]).toMatch(/^Walk north about \d+ m toward d\.$/);
  });

  test('routes on the real network are not much longer than the straight line', () => {
    const byId = new Map(realWalkways.nodes.map((n) => [n.id, n]));
    [['ecss', 'mc'], ['ps4', 'mc'], ['ecsn', 'ecss'], ['ssb', 'jsom-starbucks']].forEach(([from, to]) => {
      const route = shortestRoute(realWalkways, from, to);
      expect(route.points.length).toBeGreaterThan(5); // follows the paths, not one straight line
      expect(route.distanceMeters / distanceMeters(byId.get(from), byId.get(to))).toBeLessThan(1.8);
    });
  });
});

describe('GET /api/route', () => {
  const app = createApp({ places: realPlaces, walkways: realWalkways });

  test('returns a route between two main buildings (FR-10)', async () => {
    const res = await request(app).get('/api/route').query({ from: 'ecss', to: 'mc' });
    expect(res.status).toBe(200);
    expect(res.body.points.length).toBeGreaterThan(1);
    expect(res.body.distanceMeters).toBeGreaterThan(0);
    expect(res.body.steps[0]).toBe('Start at Engineering and Computer Science South.');
  });

  test('GET /api/route answers 404 with "no route found" (FR-11)', async () => {
    const res = await request(app).get('/api/route').query({ from: 'ecss', to: 'ch7' });
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/no walking route found/i);
  });

  test('GET /api/route/destinations lists only places on the walkway network (UC-02 A1)', async () => {
    const res = await request(app).get('/api/route/destinations');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(expect.arrayContaining(['ecss', 'mc', 'ps4']));
    expect(res.body).not.toContain('ch7');
  });

  test('answers 400 when a place is missing or unknown', async () => {
    for (const query of [{}, { from: 'ecss' }, { from: 'ecss', to: 'nowhere' }, { from: ['a', 'b'], to: 'mc' }]) {
      const res = await request(app).get('/api/route').query(query);
      expect(res.status).toBe(400);
      expect(res.body.error).toEqual(expect.any(String));
    }
  });
});
