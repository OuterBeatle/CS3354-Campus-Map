// Owner: Part B. Starting checklist made by Part A: turn each test.todo into a real test.

describe('server/database.js', () => {
  test.todo('loadPlaces returns every good record from the file');
  test.todo('loadPlaces drops records missing a name, category, lat, or lng (QR-06)');
  test.todo('loadPlaces drops records with an unknown category');
  test.todo('loadPlaces drops duplicate ids');
  test.todo('validatePlace explains why a record was rejected');
  test.todo('the real places.json has no rejected records');
});
