'use strict';
// Owner: Jay (Part A).
// Starts the server: loads the data files, then listens on PORT (default 3000).

const path = require('path');
const { createApp } = require('./app');
const { loadPlaces } = require('./database');
const { loadWalkways } = require('./routing');

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');

const places = loadPlaces(path.join(DATA_DIR, 'places.json'));
const walkways = loadWalkways(path.join(DATA_DIR, 'walkways.json'));

createApp({ places, walkways }).listen(PORT, () => {
  console.log(`CampusCompass is running. Open http://localhost:${PORT} in a browser.`);
  console.log(`Loaded ${places.length} places. Press Ctrl+C to stop.`);
});
