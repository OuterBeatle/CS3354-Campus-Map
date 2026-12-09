'use strict';
// Owner: Part C (search and filter). Written by Jay after Part C was left open.
// GET /api/search?q=library&category=academic  ->  matching places, as JSON.
// Bad input gets 400 with { error: 'helpful message' } (QR-05).

const express = require('express');
const { search, validateQuery, CATEGORIES } = require('../search');

module.exports = function searchRouter(places) {
  const router = express.Router();
  const categories = new Set([...CATEGORIES, ...places.map((place) => place.category)]);

  router.get('/', (req, res) => {
    const check = validateQuery({ q: req.query.q, category: req.query.category }, categories);
    if (!check.ok) {
      res.status(400).json({ error: check.error });
      return;
    }
    res.json(search(places, { q: check.q, category: check.category }));
  });
  return router;
};
