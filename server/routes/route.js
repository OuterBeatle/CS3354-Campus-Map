'use strict';
// Owner: Part D (walking directions).
// GET /api/route?from=ecss&to=mc  ->  { points: [[lat, lng], ...], distanceMeters, minutes, steps }
// 400 for missing or unknown places, 404 when no walking route exists (FR-11).
// GET /api/route/destinations  ->  ["ecss", "mc", ...]  places on the walkway network (UC-02 alternate flow A1).

const express = require('express');
const { shortestRoute } = require('../routing');

const NO_ROUTE = 'No walking route found between these places. Our walkway map only covers the main buildings so far.';

module.exports = function routeRouter(places, walkways) {
  const router = express.Router();
  const byId = new Map(places.map((place) => [place.id, place]));
  const linked = new Set();
  (walkways.edges || []).forEach((edge) => { linked.add(edge.from); linked.add(edge.to); });
  const destinations = places.map((place) => place.id).filter((id) => linked.has(id));

  router.get('/destinations', (req, res) => {
    res.json(destinations);
  });

  router.get('/', (req, res) => {
    const { from, to } = req.query;
    if (typeof from !== 'string' || typeof to !== 'string' || from === '' || to === '') {
      res.status(400).json({ error: 'Pick both a starting place and a destination.' });
      return;
    }
    if (!byId.has(from) || !byId.has(to)) {
      res.status(400).json({ error: 'One of those places is not on the map. Pick places from the list.' });
      return;
    }
    const route = shortestRoute(walkways, from, to, byId);
    if (!route) {
      res.status(404).json({ error: NO_ROUTE });
      return;
    }
    res.json(route);
  });
  return router;
};

module.exports.NO_ROUTE = NO_ROUTE;
