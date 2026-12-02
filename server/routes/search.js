'use strict';
// Owner: Part C (search and filter).
// GET /api/search?q=library&category=academic  ->  matching places, as JSON.
// Suggested: answer 400 with { error: 'helpful message' } for invalid input (QR-05).

const express = require('express');
// const { search } = require('../search');

module.exports = function searchRouter(places) { // eslint-disable-line no-unused-vars
  const router = express.Router();
  router.get('/', (req, res) => {
    // TODO (Part C): res.json(search(places, { q: req.query.q, category: req.query.category }))
    res.status(501).json({ error: 'Search is not built yet (Part C).' });
  });
  return router;
};
