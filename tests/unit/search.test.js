// Owner: Part C. Written by Jay after Part C was left open.

const request = require('supertest');
const { search, validateQuery, MESSAGES, MAX_QUERY_LENGTH } = require('../../server/search');
const { createApp } = require('../../server/app');
const realPlaces = require('../../server/data/places.json');

const places = [
  { id: 'ecss', name: 'Engineering and Computer Science South', category: 'academic', lat: 32.986, lng: -96.750, keywords: ['ECSS', 'ECS South'] },
  { id: 'ecsn', name: 'Engineering and Computer Science North', category: 'academic', lat: 32.987, lng: -96.750, keywords: ['ECSN'] },
  { id: 'mc', name: 'Eugene McDermott Library', category: 'library', lat: 32.987, lng: -96.748, keywords: ['MC', 'study rooms'] },
  { id: 'ps1', name: 'Parking Structure 1', category: 'parking', lat: 32.986, lng: -96.745, keywords: ['PS1', 'parking garage'] },
  { id: 'ps4', name: 'Parking Structure 4', category: 'parking', lat: 32.986, lng: -96.753 },
];
const ids = (list) => list.map((p) => p.id);

describe('server/search.js', () => {
  test('finds a place by part of its name, ignoring upper/lower case (FR-02)', () => {
    expect(ids(search(places, { q: 'mcdermott' }))).toEqual(['mc']);
    expect(ids(search(places, { q: 'LIBRARY' }))).toEqual(['mc']);
    expect(ids(search(places, { q: '  computer   science ' }))).toEqual(['ecsn', 'ecss']);
  });

  test('finds a place by one of its keywords (FR-02)', () => {
    expect(ids(search(places, { q: 'study' }))).toEqual(['mc']);
    expect(ids(search(places, { q: 'garage' }))).toEqual(['ps1']);
  });

  test('an exact building code comes first (FR-03)', () => {
    expect(ids(search(places, { q: 'ecss' }))[0]).toBe('ecss');
    expect(ids(search(places, { q: 'PS4' }))).toEqual(['ps4']);
  });

  test('names that start with the query rank above names that only contain it', () => {
    const list = [
      { id: 'a', name: 'Old Parking Lot', category: 'parking' },
      { id: 'b', name: 'Parking Lot B', category: 'parking' },
    ];
    expect(ids(search(list, { q: 'parking' }))).toEqual(['b', 'a']);
  });

  test('filters by category (FR-06)', () => {
    expect(ids(search(places, { category: 'parking' }))).toEqual(['ps1', 'ps4']);
    expect(ids(search(places, { q: 'structure 1', category: 'parking' }))).toEqual(['ps1']);
    expect(search(places, { q: 'library', category: 'parking' })).toEqual([]);
  });

  test('an empty or blank search does not throw (QR-05)', () => {
    expect(search(places, {})).toEqual([]);
    expect(search(places, { q: '   ' })).toEqual([]);
    expect(search(places)).toEqual([]);
    expect(search(null, { q: 'x' })).toEqual([]);
    expect(search(places, { q: 42 })).toEqual([]);
  });

  test('a search with no matches returns an empty list', () => {
    expect(search(places, { q: 'zzzz' })).toEqual([]);
  });

  test('500 records: 50 searches each finish in under 2 seconds (QR-01)', () => {
    const big = Array.from({ length: 500 }, (_, i) => ({
      id: 'p' + i, name: 'Building ' + i, category: i % 2 ? 'academic' : 'parking', keywords: ['k' + i],
    }));
    let slowest = 0;
    for (let i = 0; i < 50; i++) {
      const start = process.hrtime.bigint();
      search(big, { q: 'building ' + (i * 7), category: i % 3 ? '' : 'academic' });
      slowest = Math.max(slowest, Number(process.hrtime.bigint() - start) / 1e6);
    }
    expect(slowest).toBeLessThan(2000);
  });

  test('validateQuery accepts good input and cleans it', () => {
    expect(validateQuery({ q: '  ECS   South ', category: 'Academic ' })).toEqual({ ok: true, q: 'ECS South', category: 'academic' });
    expect(validateQuery({ q: '', category: 'parking' }).ok).toBe(true);
  });

  test.each([
    [{ q: '', category: '' }, MESSAGES.empty],
    [{ q: '    ' }, MESSAGES.empty],
    [{ q: '!!!' }, MESSAGES.noLetters],
    [{ q: 'x'.repeat(MAX_QUERY_LENGTH + 1) }, MESSAGES.tooLong],
    [{ q: 'library', category: 'pizza' }, MESSAGES.badCategory],
    [{ q: ['a', 'b'] }, MESSAGES.badType],
  ])('validateQuery rejects %j with a helpful message (QR-05)', (input, message) => {
    expect(validateQuery(input)).toEqual({ ok: false, error: message });
  });
});

describe('GET /api/search', () => {
  const app = createApp({ places: realPlaces });

  test('returns matching places as JSON', async () => {
    const res = await request(app).get('/api/search').query({ q: 'library' });
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual(['mc']);
  });

  test('category alone lists that category', async () => {
    const res = await request(app).get('/api/search').query({ category: 'parking' });
    expect(res.status).toBe(200);
    expect(res.body.every((p) => p.category === 'parking')).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test('no matches is 200 with an empty list, not an error', async () => {
    const res = await request(app).get('/api/search').query({ q: 'zzzz' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('GET /api/search returns 400 and a helpful message for bad input (QR-05)', async () => {
    for (const query of ['', '?q=', '?q=%25%25%25', '?q=a&q=b', '?q=x&category=nope', '?q=' + 'a'.repeat(101)]) {
      const res = await request(app).get('/api/search' + query);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe('string');
      expect(res.body.error.length).toBeGreaterThan(10);
    }
  });
});
