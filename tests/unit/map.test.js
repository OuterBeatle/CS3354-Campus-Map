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
