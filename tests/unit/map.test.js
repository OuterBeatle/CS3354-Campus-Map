// Tests for public/js/map.js (Part E), using a fake Leaflet. Written by Jay after Part E was left open.

const CampusMap = require('../../public/js/map');
const { createFakeLeaflet } = require('../helpers/fake-leaflet');

const PLACES = [
  { id: 'ecss', name: 'ECS South', lat: 32.98616, lng: -96.75036 },
  { id: 'mc', name: 'McDermott Library', lat: 32.98693, lng: -96.74763 },
  { id: 'bad', name: 'No position', lat: 'x', lng: null },
];

function setup() {
  const L = createFakeLeaflet();
  const element = {};
  const map = CampusMap.create(element, { L });
  return { L, map, element };
}

describe('public/js/map.js', () => {
  test('needs an element and Leaflet', () => {
    expect(() => CampusMap.create(null, { L: createFakeLeaflet() })).toThrow(TypeError);
    expect(() => CampusMap.create({}, {})).toThrow(/Leaflet/);
  });

  test('starts centred on UTD with OpenStreetMap tiles and the credit line (FR-01, FR-14)', () => {
    const { L, element } = setup();
    expect(L.calls.map.element).toBe(element);
    expect(L.calls.map.options.center).toEqual(CampusMap.UTD_CENTER);
    expect(L.calls.tiles.url).toBe('https://tile.openstreetmap.org/{z}/{x}/{y}.png');
    expect(L.calls.tiles.options.attribution).toMatch(/OpenStreetMap/);
  });

  test('showPlaces draws one marker per place with a position, and fits them on screen', () => {
    const { L, map } = setup();
    expect(map.showPlaces(PLACES, {})).toBe(2);
    expect(L.calls.markers.map((m) => m.options.title)).toEqual(['ECS South', 'McDermott Library']);
    expect(L.calls.markers[0].options.keyboard).toBe(true);
    expect(L.calls.fits).toHaveLength(1);
  });

  test('showPlaces again replaces the old markers', () => {
    const { L, map } = setup();
    map.showPlaces(PLACES, {});
    map.showPlaces([PLACES[0]], {});
    expect(L.calls.group.layers).toHaveLength(1);
    expect(map.showPlaces(null)).toBe(0);
  });

  test('clicking a marker calls onSelect with its place', () => {
    const { L, map } = setup();
    const onSelect = jest.fn();
    map.showPlaces(PLACES, { onSelect });
    L.calls.markers[1].fire('click');
    expect(onSelect).toHaveBeenCalledWith(PLACES[1]);
  });

  test('focusPlace zooms in, rings the place and opens its label (FR-04)', () => {
    const { L, map } = setup();
    map.showPlaces(PLACES, {});
    expect(map.focusPlace(PLACES[1])).toBe(true);
    expect(L.calls.views.pop()).toEqual({ center: [32.98693, -96.74763], zoom: 18 });
    expect(L.calls.circles[0].latlng).toEqual([32.98693, -96.74763]);
    expect(L.calls.markers[1].tooltipOpen).toBe(true);
  });

  test('focusing another place removes the old ring', () => {
    const { L, map } = setup();
    map.focusPlace(PLACES[0]);
    map.focusPlace(PLACES[1]);
    expect(L.calls.circles[0].removed).toBe(true);
    expect(map.focusPlace(PLACES[2])).toBe(false);
  });

  test('drawRoute draws the line and fits it; clearRoute removes it', () => {
    const { L, map } = setup();
    expect(map.drawRoute({ points: [[1, 2], [3, 4]] })).toBe(true);
    expect(L.calls.lines[0].points).toEqual([[1, 2], [3, 4]]);
    map.drawRoute({ points: [[5, 6]] });
    expect(L.calls.lines[0].removed).toBe(true);
    expect(L.calls.views.pop().center).toEqual([5, 6]);
    map.clearRoute();
    expect(L.calls.lines[1].removed).toBe(true);
  });

  test('a route gets a start dot and a destination dot, which go away with the route', () => {
    const { L, map } = setup();
    map.drawRoute({ points: [[1, 2], [3, 4], [5, 6]] });
    const [start, end] = L.calls.circles;
    expect(start.latlng).toEqual([1, 2]);
    expect(start.tooltip).toBe('Start');
    expect(end.latlng).toEqual([5, 6]);
    expect(end.tooltip).toBe('Destination');
    expect(start.options.fillColor).not.toBe(end.options.fillColor);
    map.drawRoute({ points: [[7, 8]] }); // a one-point route has no separate ends
    expect(start.removed && end.removed).toBe(true);
    expect(L.calls.circles).toHaveLength(2);
    map.drawRoute({ points: [[1, 2], [3, 4]] });
    map.clearRoute();
    expect(L.calls.circles.slice(2).every((c) => c.removed)).toBe(true);
    expect(map.drawRoute(null)).toBe(false);
    expect(map.drawRoute({ points: [] })).toBe(false);
  });
});

describe('public/js/map.js campus look (borrowed from the prototype)', () => {
  const AREAS = {
    boundary: [[[32.98, -96.76], [32.99, -96.76], [32.99, -96.74], [32.98, -96.74]]],
    areas: [
      { kind: 'building', name: 'ECS South', points: [[1, 1], [1, 2], [2, 2], [2, 1]] },
      { kind: 'parking', name: '', points: [[3, 3], [3, 4], [4, 4]] },
      { kind: 'green', points: [[5, 5], [5, 6], [6, 6]] },
      { kind: 'road', points: [[7, 7], [7, 8], [8, 8]] },
      { kind: 'water', points: [[9, 9], [9, 10]] },
      null,
    ],
  };

  test('keeps the map on the UTD campus (FR-01)', () => {
    const { L } = setup();
    const opts = L.calls.map.options;
    expect(opts.maxBounds).toEqual(CampusMap.CAMPUS_BOUNDS);
    expect(opts.maxBoundsViscosity).toBe(1);
    expect(opts.minZoom).toBe(15);
    const [[south, west], [north, east]] = CampusMap.CAMPUS_BOUNDS;
    expect(south).toBeLessThan(CampusMap.UTD_CENTER[0]);
    expect(north).toBeGreaterThan(CampusMap.UTD_CENTER[0]);
    expect(west).toBeLessThan(CampusMap.UTD_CENTER[1]);
    expect(east).toBeGreaterThan(CampusMap.UTD_CENTER[1]);
  });

  test('showAreas colors each known kind of area, skips the rest, and shades outside the campus', () => {
    const { L, map } = setup();
    expect(map.showAreas(AREAS)).toBe(3);
    const [outside, building, parking, green] = L.calls.polygons;
    expect(outside.rings.slice(1)).toEqual(AREAS.boundary); // the campus is the hole
    expect(outside.options.interactive).toBe(false);
    expect(building.options.fillColor).not.toBe(parking.options.fillColor);
    expect(green.options.fillColor).not.toBe(building.options.fillColor);
    expect(L.calls.polygons.every((p) => p.options.pane === 'campusAreas')).toBe(true);
    expect(L.calls.panes.campusAreas.style.zIndex).toBe(350); // under routes and pins
    expect(building.tooltip).toBe('ECS South');
    expect(parking.tooltip).toBeUndefined();
  });

  test('showAreas again replaces the old areas, and bad data draws nothing', () => {
    const { L, map } = setup();
    map.showAreas(AREAS);
    expect(map.showAreas({ areas: [AREAS.areas[0]] })).toBe(1);
    const areaLayer = L.calls.polygons[L.calls.polygons.length - 1].addedTo;
    expect(areaLayer.layers).toHaveLength(1);
    expect(map.showAreas(null)).toBe(0);
    expect(map.showAreas({})).toBe(0);
    expect(areaLayer.layers).toHaveLength(0);
  });

  test('a shape with a courtyard is drawn with the courtyard cut out', () => {
    const { L, map } = setup();
    const outerRing = [[0, 0], [0, 10], [10, 10], [10, 0]];
    const courtyard = [[4, 4], [4, 6], [6, 6], [6, 4]];
    expect(map.showAreas({ areas: [{ kind: 'building', name: 'ECS West', points: outerRing, holes: [courtyard] }] })).toBe(1);
    expect(L.calls.polygons[0].rings).toEqual([outerRing, courtyard]);
  });

  test('pins are colored by category', () => {
    const { L, map } = setup();
    map.showPlaces([
      { id: 'a', name: 'A', category: 'parking', lat: 1, lng: 2 },
      { id: 'b', name: 'B', category: 'mystery', lat: 3, lng: 4 },
    ], {});
    expect(L.calls.markers[0].options.icon.options.className).toBe('place-pin place-pin--parking');
    expect(L.calls.markers[1].options.icon.options.className).toBe('place-pin place-pin--other');
  });
});
