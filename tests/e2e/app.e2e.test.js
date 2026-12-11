/**
 * @jest-environment jsdom
 */
// Owner: Part F. Written by Jay after Part F was left open.
// Runs the whole app start to finish: the real Express server with the real data files,
// the real page (public/index.html) and every browser script, wired by public/js/main.js.
// Only Leaflet is replaced by a fake, because jsdom cannot draw map tiles.

// jsdom leaves out TextEncoder, which supertest needs.
const { TextEncoder, TextDecoder } = require('util');
Object.assign(global, { TextEncoder, TextDecoder });

const fs = require('fs');
const path = require('path');
const request = require('supertest');
const { createApp } = require('../../server/app');
const { loadPlaces } = require('../../server/database');
const { loadWalkways } = require('../../server/routing');
const CampusMap = require('../../public/js/map');
const SearchUI = require('../../public/js/search-ui');
const DirectionsUI = require('../../public/js/directions-ui');
const DetailsPanel = require('../../public/js/details-panel');
const { start } = require('../../public/js/main');
const { createFakeLeaflet } = require('../helpers/fake-leaflet');

const ROOT = path.join(__dirname, '..', '..');
const places = loadPlaces(path.join(ROOT, 'server/data/places.json'));
const walkways = loadWalkways(path.join(ROOT, 'server/data/walkways.json'));
const server = createApp({ places, walkways });
const html = fs.readFileSync(path.join(ROOT, 'public/index.html'), 'utf8');

// fetch() for the browser code, answered by the real server through supertest.
async function serverFetch(url) {
  const res = await request(server).get(url);
  return { ok: res.status >= 200 && res.status < 300, status: res.status, json: async () => res.body };
}

const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
};

async function openApp() {
  document.documentElement.innerHTML = html.replace(/^<!doctype html>/i, '');
  const L = createFakeLeaflet();
  const env = {
    document,
    console: { error: jest.fn() },
    fetch: serverFetch,
    CampusMap: { create: (el) => CampusMap.create(el, { L }) },
    SearchUI: { create: (el, o) => SearchUI.create(el, { ...o, fetch: serverFetch, delayMs: 0 }) },
    DirectionsUI: { create: (el, o) => DirectionsUI.create(el, { ...o, fetch: serverFetch }) },
    DetailsPanel,
  };
  const app = await start(env);
  const $ = (sel) => document.querySelector(sel);
  async function searchFor(text, category = '') {
    $('#search-input').value = text;
    $('#search-category').value = category;
    $('.search-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  }
  async function directions(from, to) {
    $('#directions-from').value = from;
    $('#directions-to').value = to;
    $('.directions-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  }
  return { app, L, env, $, searchFor, directions };
}

describe('whole app, start to finish', () => {
  test('the page loads every place from the server as a map marker (FR-01)', async () => {
    const { L, env, app } = await openApp();
    expect(env.console.error).not.toHaveBeenCalled();
    expect(app.places).toHaveLength(places.length);
    expect(L.calls.markers).toHaveLength(places.length);
    expect(document.querySelector('.app-footer').textContent).toMatch(/OpenStreetMap contributors/); // FR-14
  });

  test('UC-01: search for a place, pick it, see it on the map and its details', async () => {
    const { L, $, searchFor } = await openApp();
    await searchFor('library');
    const results = document.querySelectorAll('.search-result');
    expect(results).toHaveLength(1);
    expect(results[0].textContent).toMatch('Eugene McDermott Library');

    results[0].click();
    const mc = places.find((p) => p.id === 'mc');
    expect(L.calls.views.pop()).toEqual({ center: [mc.lat, mc.lng], zoom: 18 }); // FR-04
    expect($('#details').hidden).toBe(false); // FR-05
    expect($('.details-title').textContent).toBe('Eugene McDermott Library');
    expect($('.details-description').textContent).toBe(mc.description);
    expect($('#search-results').hidden).toBe(true);
  });

  test('UC-01 by building code: typing "ECSS" puts ECS South first', async () => {
    const { searchFor } = await openApp();
    await searchFor('ECSS');
    expect(document.querySelector('.search-result').dataset.id).toBe('ecss');
  });

  test('UC-01 from the map: clicking a marker opens that place', async () => {
    const { L, $ } = await openApp();
    const i = places.findIndex((p) => p.id === 'vc');
    L.calls.markers[i].fire('click');
    expect($('.details-title').textContent).toBe('UT Dallas Visitor Center');
    expect($('.details-address').textContent).toBe(places[i].address);
  });

  test('UC-03: filter by category', async () => {
    const { searchFor } = await openApp();
    await searchFor('', 'parking');
    const ids = [...document.querySelectorAll('.search-result')].map((b) => b.dataset.id);
    const expected = places.filter((p) => p.category === 'parking').map((p) => p.id).sort();
    expect(ids.sort()).toEqual(expected);
    await searchFor('structure 4', 'parking');
    expect([...document.querySelectorAll('.search-result')].map((b) => b.dataset.id)).toEqual(['ps4']);
  });

  test('UC-02: get walking directions between two main buildings', async () => {
    const { L, $, directions } = await openApp();
    await directions('ecss', 'mc');
    expect($('.directions-summary').textContent).toMatch(/^About \d+ m, \d+ minutes? on foot\.$/);
    expect(document.querySelectorAll('.directions-steps li').length).toBeGreaterThan(2);
    expect(L.calls.lines).toHaveLength(1); // drawn on the map
    expect(L.calls.lines[0].points[0]).toEqual([places[0].lat, places[0].lng]);
  });

  test('UC-02 alternate flow: "no route found" for a building off the walkway network (FR-11)', async () => {
    const { L, $, directions } = await openApp();
    await directions('ecss', 'mc');
    await directions('ecss', 'ch7');
    expect($('.directions-message').textContent).toMatch(/No walking route found/);
    expect(L.calls.lines[0].removed).toBe(true); // the old route is gone
  });

  test('UC-02 from a selected place: "Directions to here", pick a start, see the route', async () => {
    const { L, $, searchFor } = await openApp();
    await searchFor('library');
    document.querySelector('.search-result').click();
    $('.details-directions').click(); // step 1
    await settle();
    expect($('#directions-to').value).toBe('mc'); // step 2: asks for a starting place
    expect($('.directions-prompt').textContent).toMatch(/starting from/);
    expect(document.activeElement).toBe($('#directions-from'));
    $('#directions-from').value = 'ps4'; // step 3
    $('.directions-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
    expect($('.directions-summary').textContent).toMatch(/^About \d+ m/); // step 4
    expect(L.calls.lines).toHaveLength(1);
  });

  test('"Directions from here" on one place, then "Directions to here" on another, draws the route', async () => {
    const { L, $, searchFor } = await openApp();
    await searchFor('library');
    document.querySelector('.search-result').click();
    $('.details-directions-from').click();
    await settle();
    expect($('#directions-from').value).toBe('mc');
    expect($('.directions-prompt').textContent).toMatch(/where you are going/);
    expect(document.activeElement).toBe($('#directions-to'));
    await searchFor('Parking Structure 4');
    document.querySelector('.search-result').click();
    $('.details-directions').click();
    await settle();
    expect($('#directions-to').value).toBe('ps4');
    expect($('.directions-summary').textContent).toMatch(/^About \d+ m/);
    expect(L.calls.lines).toHaveLength(1);
  });

  test('UC-02 alternate flow A1: directions to a place off the walkway network are not available', async () => {
    const { L, $ } = await openApp();
    const i = places.findIndex((p) => p.id === 'ch7');
    L.calls.markers[i].fire('click');
    $('.details-directions').click();
    await settle();
    expect($('.directions-message').textContent).toMatch(/not available/);
  });

  test('UC-04: view details, then go back to the results', async () => {
    const { $, searchFor } = await openApp();
    await searchFor('parking');
    const second = document.querySelectorAll('.search-result')[1];
    second.click();
    $('.details-back').click(); // FR-09
    expect($('#details').hidden).toBe(true);
    expect($('#search-results').hidden).toBe(false);
    expect(document.activeElement).toBe(second);
  });

  test('FR-07: Clear empties the search', async () => {
    const { $, searchFor } = await openApp();
    await searchFor('library');
    $('.search-clear').click();
    expect($('#search-input').value).toBe('');
    expect(document.querySelectorAll('.search-result')).toHaveLength(0);
  });

  test('QR-05: 20 invalid or empty searches all show a helpful message', async () => {
    const { $, searchFor } = await openApp();
    const bad = ['', ' ', '   ', '!!!', '%%%', '???', '<>', '--', '...', '@#$',
      'x'.repeat(101), 'zzzz', 'qqqqq', 'not a building', '12345678', 'ecss!!!zz', '****', '()', '\t', 'xyzzy'];
    expect(bad).toHaveLength(20);
    for (const text of bad) {
      await searchFor(text);
      const message = $('#search-status').textContent;
      expect(message.length).toBeGreaterThan(20);
      expect($('#search-status').classList.contains('search-error')).toBe(true);
      expect(document.querySelectorAll('.search-result')).toHaveLength(0);
    }
  }, 15000); // 20 searches in a row can pass Jest's 5 s default on a cold first run (seen in Appendix B)
});
