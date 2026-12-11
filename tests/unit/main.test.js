/**
 * @jest-environment jsdom
 */
// Owner: Jay (Part A). Tests that public/js/main.js connects the parts correctly, using fake parts.

const { start } = require('../../public/js/main');
const DetailsPanel = require('../../public/js/details-panel');

const PLACES = [
  { id: 'ecss', name: 'ECSS', category: 'academic', lat: 32.98, lng: -96.75 },
  { id: 'mcdermott', name: 'McDermott Library', category: 'library', lat: 32.99, lng: -96.75 }
];

function fakeEnv({ fetchResult } = {}) {
  document.body.innerHTML =
    '<div id="map"></div><section id="search"></section><section id="details"></section><section id="directions"></section>';
  const parts = {
    map: { showPlaces: jest.fn(), focusPlace: jest.fn(), drawRoute: jest.fn(), clearRoute: jest.fn() },
    search: { showResults: jest.fn(), hideResults: jest.fn() },
    directions: { setPlaces: jest.fn() }
  };
  const env = {
    document,
    console: { error: jest.fn() },
    fetch: jest.fn(fetchResult || (async () => ({ ok: true, json: async () => PLACES }))),
    CampusMap: { create: jest.fn(() => parts.map) },
    SearchUI: { create: jest.fn(() => parts.search) },
    DirectionsUI: { create: jest.fn(() => parts.directions) },
    DetailsPanel
  };
  return { env, parts };
}

test('creates every part in its own element', async () => {
  const { env } = fakeEnv();
  await start(env);
  expect(env.CampusMap.create).toHaveBeenCalledWith(document.getElementById('map'));
  expect(env.SearchUI.create.mock.calls[0][0]).toBe(document.getElementById('search'));
  expect(env.DirectionsUI.create.mock.calls[0][0]).toBe(document.getElementById('directions'));
  expect(document.getElementById('details').classList.contains('details-panel')).toBe(true);
});

test('loads the places and gives them to the map and the directions panel', async () => {
  const { env, parts } = fakeEnv();
  const app = await start(env);
  expect(env.fetch).toHaveBeenCalledWith('/api/places');
  expect(parts.map.showPlaces).toHaveBeenCalledWith(PLACES, expect.any(Object));
  expect(parts.directions.setPlaces).toHaveBeenCalledWith(PLACES);
  expect(app.places).toBe(PLACES);
});

test('picking a search result zooms the map, hides the results, and opens the details', async () => {
  const { env, parts } = fakeEnv();
  const app = await start(env);
  env.SearchUI.create.mock.calls[0][1].onSelect(PLACES[1]);
  expect(parts.map.focusPlace).toHaveBeenCalledWith(PLACES[1]);
  expect(parts.search.hideResults).toHaveBeenCalled();
  expect(app.details.isOpen()).toBe(true);
  expect(document.querySelector('#details h2').textContent).toBe('McDermott Library');
});

test('clicking a map marker does the same as picking a search result', async () => {
  const { env, parts } = fakeEnv();
  const app = await start(env);
  parts.map.showPlaces.mock.calls[0][1].onSelect(PLACES[0]);
  expect(parts.map.focusPlace).toHaveBeenCalledWith(PLACES[0]);
  expect(app.details.currentPlace()).toBe(PLACES[0]);
});

test('"Back to results" closes the details and shows the results again', async () => {
  const { env, parts } = fakeEnv();
  const app = await start(env);
  app.selectPlace(PLACES[0]);
  document.querySelector('#details .details-back').click();
  expect(app.details.isOpen()).toBe(false);
  expect(parts.search.showResults).toHaveBeenCalledTimes(1);
});

test('a route from the directions panel is drawn on the map, and clearing removes it', async () => {
  const { env, parts } = fakeEnv();
  await start(env);
  const options = env.DirectionsUI.create.mock.calls[0][1];
  const route = { points: [[32.98, -96.75], [32.99, -96.75]] };
  options.onRoute(route);
  expect(parts.map.drawRoute).toHaveBeenCalledWith(route);
  options.onClear();
  expect(parts.map.clearRoute).toHaveBeenCalled();
});

test('if the server answers with an error, the page still starts with no places', async () => {
  const { env, parts } = fakeEnv({ fetchResult: async () => ({ ok: false, status: 500 }) });
  const app = await start(env);
  expect(app.places).toEqual([]);
  expect(parts.map.showPlaces).toHaveBeenCalledWith([], expect.any(Object));
  expect(env.console.error).toHaveBeenCalled();
});

test('if the network fails, the page still starts with no places', async () => {
  const { env } = fakeEnv({ fetchResult: async () => { throw new Error('offline'); } });
  const app = await start(env);
  expect(app.places).toEqual([]);
  expect(env.console.error).toHaveBeenCalled();
});

test('loads the colored campus areas for the map when the map can show them', async () => {
  const AREAS = { areas: [] };
  const { env, parts } = fakeEnv({
    fetchResult: async (url) => ({ ok: true, json: async () => (url === '/data/campus-areas.json' ? AREAS : PLACES) })
  });
  parts.map.showAreas = jest.fn(() => 0);
  const app = await start(env);
  expect(env.fetch).toHaveBeenCalledWith('/data/campus-areas.json');
  expect(parts.map.showAreas).toHaveBeenCalledWith(AREAS);
  expect(app.places).toBe(PLACES);
});

test('if the campus areas fail to load, the places still load', async () => {
  const { env, parts } = fakeEnv({
    fetchResult: async (url) => (url === '/data/campus-areas.json'
      ? { ok: false, status: 404 }
      : { ok: true, json: async () => PLACES })
  });
  parts.map.showAreas = jest.fn();
  const app = await start(env);
  expect(parts.map.showAreas).not.toHaveBeenCalled();
  expect(env.console.error).toHaveBeenCalledWith('Could not load campus areas:', expect.any(Error));
  expect(app.places).toBe(PLACES);
});
