'use strict';
// Owner: Jay (Part A).
// Builds the Express app. It does not start listening (server/index.js does that),
// so tests can create an app with their own data.

const path = require('path');
const express = require('express');
const placesRouter = require('./routes/places'); // Part B
const searchRouter = require('./routes/search'); // Part C
const routeRouter = require('./routes/route'); // Part D

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const LEAFLET_DIR = path.join(path.dirname(require.resolve('leaflet/package.json')), 'dist');

/**
 * @param {object} [data]
 * @param {Array<object>} [data.places] place records (see server/database.js for the shape)
 * @param {{nodes: Array<object>, edges: Array<object>}} [data.walkways] walkway graph (see server/routing.js)
 */
function createApp({ places = [], walkways = { nodes: [], edges: [] } } = {}) {
  const app = express();
  app.disable('x-powered-by');

  // The page, its scripts and styles, and Leaflet served from node_modules,
  // so there is no CDN and no build step.
  app.use(express.static(PUBLIC_DIR));
  app.use('/vendor/leaflet', express.static(LEAFLET_DIR));

  // JSON API. Search runs on the server (P2 ADR-01).
  app.use('/api/places', placesRouter(places));
  app.use('/api/search', searchRouter(places));
  app.use('/api/route', routeRouter(places, walkways));
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Last-resort error handler: the user gets a message, never a stack trace.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
  });

  return app;
}

module.exports = { createApp };
