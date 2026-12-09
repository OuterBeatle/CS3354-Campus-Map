// S-01 CampusCompass data loading spike — Cyril Canete

const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { loadPlaces } = require('../../server/database');

const campusDataFile = path.resolve(__dirname, '../../server/data/places.json');

// Time how long the CampusCompass loader takes to read and validate the data.
const startTime = performance.now();
const loadedPlaces = loadPlaces(campusDataFile);
const loadTimeMs = performance.now() - startTime;

// Count the original records so we can see how many the loader rejected.
const originalPlaces = JSON.parse(fs.readFileSync(campusDataFile, 'utf8'));
const rejectedCount = originalPlaces.length - loadedPlaces.length;

console.log('S-01 CampusCompass Data Check');
console.log(`Node version: ${process.version}`);
console.log(`Locations in the JSON file: ${originalPlaces.length}`);
console.log(`Locations loaded successfully: ${loadedPlaces.length}`);
console.log(`Locations rejected: ${rejectedCount}`);
console.log(`Time to load and validate: ${loadTimeMs.toFixed(3)} ms`);