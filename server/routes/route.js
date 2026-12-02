'use strict';
// Owner: Part D (walking directions).
// GET /api/route?from=ecss&to=jsom  ->  { points: [[lat, lng], ...], distanceMeters }
// Suggested: 404 with { error: 'No walking route found between these places.' } (FR-11).

const express = require('express');
// const { shortestRoute } = require('../routing');

module.exports = function routeRouter(places, walkways) { // eslint-disable-line no-unused-vars
  const router = express.Router();
  router.get('/', (req, res) => {
    // TODO (Part D)
    res.status(501).json({ error: 'Walking directions are not built yet (Part D).' });
  });
  return router;
};
