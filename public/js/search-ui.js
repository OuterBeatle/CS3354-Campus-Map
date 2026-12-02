/*
 * Owner: Part C (search and filter).
 * Search box, category filter, results list, clear button, and "no results" message (FR-02, FR-03, FR-06, QR-05).
 * Calls GET /api/search?q=...&category=... . Clicking or pressing Enter on a result calls options.onSelect(place).
 * showResults() should move keyboard focus back to the results list (QR-04).
 * Starting stub made by Part A: it has the method names public/js/main.js calls,
 * so the page loads without errors. Replace the insides with the real thing.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.SearchUI = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function create(element, options) { // eslint-disable-line no-unused-vars
    // TODO (Part C (search and filter))
    return {
      showResults: function () {},
      hideResults: function () {}
    };
  }

  return { create: create };
});
