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

createApp({ places, walkways }).listen(PORT, (error) => {
  // Express 5 passes listen errors here; without this check a busy port still printed "running".
  if (error) {
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${PORT} is already in use (another copy of the server may still be running). Stop it, or start with a different PORT.`
      : `Could not start the server: ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`CampusCompass is running. Open http://localhost:${PORT} in a browser.`);
  console.log(`Loaded ${places.length} places. Press Ctrl+C to stop.`);
});
