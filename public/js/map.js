/*
 * Owner: Part E (the map). Written by Jay after Part E was left open.
 * Map renderer (P2 section 6.3): the Leaflet map, place markers, zoom to the selected place (FR-01, FR-04),
 * the route line, and the OpenStreetMap credit line (FR-14). Tiles: https://tile.openstreetmap.org/{z}/{x}/{y}.png
 *
 * options: { L? }  (Leaflet; tests pass a fake one, the page uses window.L)
 */
(function (root, factory) {
  'use strict';
  var api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.CampusMap = api;
  }
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  var UTD_CENTER = [32.9866, -96.7499];
  var START_ZOOM = 16;
  var FOCUS_ZOOM = 18;
  var TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var ROUTE_STYLE = { color: '#c75b12', weight: 6, opacity: 0.85 };
  var HIGHLIGHT_STYLE = { radius: 18, color: '#c75b12', weight: 4, fillOpacity: 0.15 };
  // Dots at the two ends of a route, so it is clear which way it goes.
  var START_STYLE = { radius: 8, color: '#ffffff', weight: 3, fillColor: '#1b7f3b', fillOpacity: 1 };
  var END_STYLE = { radius: 8, color: '#ffffff', weight: 3, fillColor: '#a61b1b', fillOpacity: 1 };

  function hasPosition(place) {
    return place && Number.isFinite(place.lat) && Number.isFinite(place.lng);
  }

  function create(element, options) {
    var L = (options && options.L) || (root && root.L);
    if (!element) throw new TypeError('CampusMap.create needs a map element');
    if (!L) throw new Error('Leaflet did not load, so the map cannot be shown.');

    var map = L.map(element, { center: UTD_CENTER, zoom: START_ZOOM, zoomControl: true });
    L.tileLayer(TILE_URL, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);

    var markerLayer = L.layerGroup().addTo(map);
    var markers = {};
    var highlight = null;
    var routeLine = null;
    var routeEnds = [];

    function showPlaces(places, opts) {
      var onSelect = opts && typeof opts.onSelect === 'function' ? opts.onSelect : function () {};
      markerLayer.clearLayers();
      markers = {};
      var shown = (Array.isArray(places) ? places : []).filter(hasPosition);
      shown.forEach(function (place) {
        var marker = L.marker([place.lat, place.lng], { title: place.name, alt: place.name, keyboard: true });
        marker.bindTooltip(place.name);
        marker.on('click', function () { onSelect(place); });
        marker.addTo(markerLayer);
        markers[place.id] = marker;
      });
      if (shown.length > 1) {
        map.fitBounds(shown.map(function (p) { return [p.lat, p.lng]; }), { padding: [30, 30] });
      }
      return shown.length;
    }

    function focusPlace(place) {
      if (!hasPosition(place)) return false;
      if (highlight) map.removeLayer(highlight);
      highlight = L.circleMarker([place.lat, place.lng], HIGHLIGHT_STYLE).addTo(map);
      map.setView([place.lat, place.lng], FOCUS_ZOOM);
      var marker = markers[place.id];
      if (marker) marker.openTooltip();
      return true;
    }

    function clearRoute() {
      if (routeLine) map.removeLayer(routeLine);
      routeLine = null;
      routeEnds.forEach(function (dot) { map.removeLayer(dot); });
      routeEnds = [];
    }

    function drawRoute(route) {
      clearRoute();
      if (!route || !Array.isArray(route.points) || route.points.length === 0) return false;
      routeLine = L.polyline(route.points, ROUTE_STYLE).addTo(map);
      if (route.points.length > 1) {
        var last = route.points[route.points.length - 1];
        routeEnds = [
          L.circleMarker(route.points[0], START_STYLE).bindTooltip('Start').addTo(map),
          L.circleMarker(last, END_STYLE).bindTooltip('Destination').addTo(map)
        ];
        map.fitBounds(route.points, { padding: [40, 40] });
      }
      else map.setView(route.points[0], FOCUS_ZOOM);
      return true;
    }

    return {
      showPlaces: showPlaces,
      focusPlace: focusPlace,
      drawRoute: drawRoute,
      clearRoute: clearRoute,
      leafletMap: map
    };
  }

  return { create: create, UTD_CENTER: UTD_CENTER, ATTRIBUTION: ATTRIBUTION };
});
