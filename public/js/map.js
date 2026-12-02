/*
 * Owner: Part E (the map).
 * Map renderer (P2 section 6.3): the Leaflet map, place markers, zoom to the selected place (FR-01, FR-04),
 * the route line, and the OpenStreetMap credit line (FR-14). Tiles: https://tile.openstreetmap.org/{z}/{x}/{y}.png
 * Starting stub made by Part A: it has the method names public/js/main.js calls,
 * so the page loads without errors. Replace the insides with the real thing.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.CampusMap = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function create(element) { // eslint-disable-line no-unused-vars
    // TODO (Part E (the map))
    return {
      showPlaces: function () {},
      focusPlace: function () {},
      drawRoute: function () {},
      clearRoute: function () {}
    };
  }

  return { create: create };
});
