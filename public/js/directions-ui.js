/*
 * Owner: Part D (walking directions).
 * Directions panel: pick a start and end place, call GET /api/route?from=...&to=..., then
 * options.onRoute(route), or show "no route found" (FR-10, FR-11).
 * Starting stub made by Part A: it has the method names public/js/main.js calls,
 * so the page loads without errors. Replace the insides with the real thing.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.DirectionsUI = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function create(element, options) { // eslint-disable-line no-unused-vars
    // TODO (Part D (walking directions))
    return {
      setPlaces: function () {}
    };
  }

  return { create: create };
});
