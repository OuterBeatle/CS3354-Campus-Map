'use strict';
// Owner: Part B (campus data).
// GET /api/places  ->  every approved place, as JSON. Used by the map to draw markers.

const express = require('express');

module.exports = function placesRouter(places) {
  const router = express.Router();
  router.get('/', (req, res) => {
    res.json(places);
  });
  return router;
};
