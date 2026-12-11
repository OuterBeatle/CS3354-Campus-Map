/*
 * Owner: Jay (Part A). Connects the parts of the page. If your part needs a change
 * here, ask Jay.
 *
 * Each part provides one global with a create() function. These are the methods
 * this file calls, so please keep these names:
 *
 *   CampusMap.create(el)                          Part E, public/js/map.js
 *     .showPlaces(places, { onSelect(place) })      draw markers; marker click calls onSelect
 *     .focusPlace(place)                            zoom to and highlight one place (FR-04)
 *     .drawRoute(route) / .clearRoute()             route = { points: [[lat, lng], ...] }
 *
 *   SearchUI.create(el, { onSelect(place) })      Part C, public/js/search-ui.js
 *     .showResults() / .hideResults()               show or hide the results list
 *
 *   DirectionsUI.create(el, { onRoute(route), onClear() })   Part D, public/js/directions-ui.js
 *     .setPlaces(places)                            places to offer as start and end
 *
 *   DetailsPanel.create(el, { onBack() })         Part A, public/js/details-panel.js
 *     .show(place) / .hide()
 */
(function (root, factory) {
  'use strict';
  var app = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = app;
  } else {
    root.CampusCompassApp = app;
    root.document.addEventListener('DOMContentLoaded', function () { app.start(root); });
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  async function loadPlaces(env) {
    try {
      var response = await env.fetch('/api/places');
      if (!response.ok) throw new Error('GET /api/places answered ' + response.status);
      return await response.json();
    } catch (error) {
      env.console.error('Could not load campus places:', error);
      return [];
    }
  }

  // Colored campus areas (buildings, parking, green space). The map still works without them.
  async function loadAreas(env, map) {
    if (typeof map.showAreas !== 'function') return 0;
    try {
      var response = await env.fetch('/data/campus-areas.json');
      if (!response.ok) throw new Error('GET /data/campus-areas.json answered ' + response.status);
      return map.showAreas(await response.json());
    } catch (error) {
      env.console.error('Could not load campus areas:', error);
      return 0;
    }
  }

  /** env is the browser window in real use, or a fake one in tests. */
  async function start(env) {
    var doc = env.document;
    var map, search, details, directions;

    function selectPlace(place) {
      map.focusPlace(place);
      search.hideResults();
      details.show(place);
    }

    map = env.CampusMap.create(doc.getElementById('map'));
    search = env.SearchUI.create(doc.getElementById('search'), { onSelect: selectPlace });
    details = env.DetailsPanel.create(doc.getElementById('details'), {
      onBack: function () {
        details.hide();
        search.showResults();
      },
      onDirections: function (place) { directions.setDestination(place); }, // UC-02 starts from the selected place
      onDirectionsFrom: function (place) { directions.setStart(place); }
    });
    directions = env.DirectionsUI.create(doc.getElementById('directions'), {
      onRoute: function (route) { map.drawRoute(route); },
      onClear: function () { map.clearRoute(); }
    });

    var areasLoaded = loadAreas(env, map);
    var places = await loadPlaces(env);
    map.showPlaces(places, { onSelect: selectPlace });
    directions.setPlaces(places);
    await areasLoaded;

    return { map: map, search: search, details: details, directions: directions, places: places, selectPlace: selectPlace };
  }

  return { start: start };
});
