// Owner: Jay (Part A). Tests for server/app.js: the page, the files it needs, and API errors.

const request = require('supertest');
const { createApp } = require('../../server/app');

const PLACES = [{ id: 'ecss', name: 'ECSS', category: 'academic', lat: 32.98, lng: -96.75 }];

describe('server/app.js', () => {
  const app = createApp({ places: PLACES });

  test('serves the main page', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.type).toBe('text/html');
    expect(res.text).toContain('CampusCompass');
  });

  test.each([
    '/vendor/leaflet/leaflet.js',
    '/vendor/leaflet/leaflet.css',
    '/js/main.js',
    '/js/details-panel.js',
    '/js/map.js',
    '/js/search-ui.js',
    '/js/directions-ui.js',
    '/css/style.css',
    '/css/details-panel.css'
  ])('serves %s, which the page loads', async (url) => {
    const res = await request(app).get(url);
    expect(res.status).toBe(200);
  });

  test('every script and stylesheet the page links to exists', async () => {
    const page = (await request(app).get('/')).text;
    const urls = [...page.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect([url, (await request(app).get(url)).status]).toEqual([url, 200]);
    }
  });

  test('GET /api/places returns the places it was given', async () => {
    const res = await request(app).get('/api/places');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(PLACES);
  });

  test('an unknown API address gives a JSON 404', async () => {
    const res = await request(app).get('/api/nothing-here');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  test('does not announce that it runs Express', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('works with no data at all', async () => {
    const res = await request(createApp()).get('/api/places');
    expect(res.body).toEqual([]);
  });

  test('a server error gives a friendly JSON message, not a stack trace', async () => {
    // Force the places route to throw: a record that points to itself can't be turned into JSON.
    const looped = {};
    looped.self = looped;
    const bad = createApp({ places: [looped] });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(bad).get('/api/places');
    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(res.body.error).toMatch(/something went wrong/i);
    expect(res.text).not.toMatch(/at .*\.js/);
  });
});
