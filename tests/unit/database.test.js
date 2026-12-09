// Part B campus data tests — Cyril Canete.
// Based on Part A's starter test checklist.
const fs = require('fs');
const { loadPlaces, validatePlace } = require('../../server/database');

describe('server/database.js', () => {
  test('loadPlaces returns every good record from the file', () => {

  const places = 
  [
    { id: 'ecss', name: 'ECSS', category: 'academic', lat: 32.98, lng: -96.75 },
    { id: 'ecsn', name: 'ECSN', category: 'academic', lat: 32.99, lng: -96.76 },
  ];

  const readFile = jest.spyOn(fs, 'readFileSync').mockReturnValueOnce(
    JSON.stringify(places)
  );

  try 
  {
    expect(loadPlaces('test-places.json')).toEqual(places);
  } 
  finally 
  {
    readFile.mockRestore();
  }
});
  
  test('loadPlaces drops records missing required fields (QR-06)', () => {

  const validEcss = 
    {
      id: 'ecss',
      name: 'ECSS',
      category: 'academic',
      lat: 32.98,
      lng: -96.75,
    };

    const mixedRecords = 
    [
      null,
      { ...validEcss, id: 'no-name', name: undefined },
      { ...validEcss, id: 'no-category', category: undefined },
      { ...validEcss, id: 'no-latitude', lat: undefined },
      { ...validEcss, id: 'no-longitude', lng: undefined },
      validEcss,
    ];

    const readFileMock = jest
      .spyOn(fs, 'readFileSync')
      .mockReturnValueOnce(JSON.stringify(mixedRecords));

    try 
    {
      const loadedPlaces = loadPlaces('test-places.json');
      expect(loadedPlaces).toEqual([validEcss]);
    } 
    finally 
    {
      readFileMock.mockRestore();
    }
  });
  
  test('loadPlaces drops records with an unknown category', () => {

  const valid = 
  {
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
    lng: -96.75,
  };
  const unknown = { ...valid, id: 'other', category: 'unknown-category' };

  const readFile = jest.spyOn(fs, 'readFileSync').mockReturnValueOnce(
    JSON.stringify([valid, unknown])
  );

  try 
  {
    expect(loadPlaces('test-places.json')).toEqual([valid]);
  } 
  finally 
  {
    readFile.mockRestore();
  }
});
  
  test('loadPlaces keeps the first valid record for each ID', () => {

  const first = 
  {
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
    lng: -96.75,
  };
  const duplicate = { ...first, name: 'Duplicate ECSS' };
  const other = { ...first, id: 'ecsn', name: 'ECSN' };

  const readFile = jest.spyOn(fs, 'readFileSync').mockReturnValueOnce(
    JSON.stringify([first, duplicate, other])
  );

  try 
  {
    expect(loadPlaces('test-places.json')).toEqual([first, other]);
  } 
  finally 
  {
    readFile.mockRestore();
  }
});
  
  test('the real places.json has no rejected records', () => {
  const { loadPlaces } = require('../../server/database');
  const placesPath = require.resolve('../../server/data/places.json');
  const records = require(placesPath);

  expect(records.length).toBeGreaterThan(0);
  expect(loadPlaces(placesPath)).toEqual(records);
});

  test('rejects a place with missing longitude', () => {
  const { validatePlace } = require('../../server/database');
  
  const ecssWithoutLongitude = 
  {
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
  };

  const validation = validatePlace(ecssWithoutLongitude);

  expect(validation.ok).toBe(false);
  expect(validation.reason).toMatch(/longitude|lng/i);
});

  test('accepts ECSS when all required fields are present', () => {
  const { validatePlace } = require('../../server/database');

  const completeEcssRecord = 
  {
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
    lng: -96.75,
  };

  const validation = validatePlace(completeEcssRecord);

  expect(validation).toEqual({ ok: true });
});
  test('rejects ECSS when its latitude is missing', () => {
  const { validatePlace } = require('../../server/database');

  const ecssWithoutLatitude = 
  {
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lng: -96.75,
  };

  const validation = validatePlace(ecssWithoutLatitude);

  expect(validation.ok).toBe(false);
  expect(validation.reason).toMatch(/latitude|lat/i);
});

  test('rejects longitude supplied as text', () => {
  const { validatePlace } = require('../../server/database');

  const validation = validatePlace({
    id: 'ecss',
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
    lng: '-96.75',
  });

  expect(validation.ok).toBe(false);
  expect(validation.reason).toMatch(/longitude/i);
});
  test('rejects a place with no name', () => {
  const { validatePlace } = require('../../server/database');

  const validation = validatePlace({
    id: 'ecss',
    category: 'academic',
    lat: 32.98,
    lng: -96.75,
  });

  expect(validation.ok).toBe(false);
  expect(validation.reason).toMatch(/name/i);
});
  test.each([undefined, 'ECSS North'])('rejects invalid ID %p', (id) => {
  const { validatePlace } = require('../../server/database');

  const validation = validatePlace({
    id,
    name: 'ECSS',
    category: 'academic',
    lat: 32.98,
    lng: -96.75,
  });

  expect(validation).toEqual({ ok: false, reason: 'Missing or invalid ID' });
});
test('rejects a place with no category', () => {
  const { validatePlace } = require('../../server/database');

  const validation = validatePlace({
    id: 'ecss',
    name: 'ECSS',
    lat: 32.98,
    lng: -96.75,
  });

  expect(validation).toEqual({ ok: false, reason: 'Missing or invalid category' });
});
});
