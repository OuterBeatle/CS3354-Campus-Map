/*
 * Owner: Part E (the map). Written by Jay after Part E was left open.
 * Map renderer (P2 section 6.3): the Leaflet map, place markers, zoom to the selected place (FR-01, FR-04),
 * the route line, and the OpenStreetMap credit line (FR-14). Tiles: https://tile.openstreetmap.org/{z}/{x}/{y}.png
 *
 * The map is held to the UTD campus (CAMPUS_BOUNDS, MIN_ZOOM). Buildings, parking lots, green space and
 * water are colored from public/data/campus-areas.json (made by scripts/build-campus-areas.mjs), and
 * everything outside UTD's boundary is shaded. The colors follow Arsh's prototype (CampusCompass_Demo).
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
  var MIN_ZOOM = 15;
  // South-west and north-east corners. The map cannot be dragged past these (FR-01: the UTD campus).
  var CAMPUS_BOUNDS = [[32.9760, -96.7625], [32.9990, -96.7380]];
  var WORLD = [[89, -179], [89, 179], [-89, 179], [-89, -179]];
  var FOCUS_ZOOM = 18;
  var TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var ROUTE_STYLE = { color: '#1677ff', weight: 6, opacity: 0.9 };
  var HIGHLIGHT_STYLE = { radius: 18, color: '#f3c969', weight: 4, fillOpacity: 0.2 };
  // Fill colors for each kind of campus area, and the shade outside campus.
  var AREA_STYLES = {
    building: { color: '#9a4a12', weight: 1, fillColor: '#e8833a', fillOpacity: 0.55 },
    parking: { color: '#4263a6', weight: 1, fillColor: '#6f8cc7', fillOpacity: 0.35 },
    green: { stroke: false, fillColor: '#5fa86b', fillOpacity: 0.35 },
    water: { stroke: false, fillColor: '#3d8fd1', fillOpacity: 0.55 }
  };
  var OUTSIDE_STYLE = { color: '#154734', weight: 2, fillColor: '#182230', fillOpacity: 0.35, interactive: false };
  var PIN_CATEGORIES = ['academic', 'library', 'dining', 'facilities', 'parking', 'residential'];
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

    var map = L.map(element, {
      center: UTD_CENTER,
      zoom: START_ZOOM,
      minZoom: MIN_ZOOM,
      maxBounds: CAMPUS_BOUNDS,
      maxBoundsViscosity: 1.0,
      zoomControl: true
    });
    L.tileLayer(TILE_URL, { minZoom: MIN_ZOOM, maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
    // Campus areas go in their own layer under the route line and the pins.
    var areaPane = map.createPane('campusAreas');
    areaPane.style.zIndex = 350;
    var areaLayer = L.layerGroup().addTo(map);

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
        var marker = L.marker([place.lat, place.lng], {
          icon: pinFor(place),
          title: place.name,
          alt: place.name,
          keyboard: true
        });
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

    function pinFor(place) {
      var kind = PIN_CATEGORIES.indexOf(place.category) >= 0 ? place.category : 'other';
      return L.divIcon({ className: 'place-pin place-pin--' + kind, iconSize: [19, 19], iconAnchor: [10, 10] });
    }

    /** Colors the campus areas and shades outside UTD.
     *  data: { boundary: [ring], areas: [{ kind, name, points, holes? }] }  (holes: courtyards cut out of a shape) */
    function showAreas(data) {
      areaLayer.clearLayers();
      if (!data || !Array.isArray(data.areas)) return 0;
      if (Array.isArray(data.boundary) && data.boundary.length > 0) {
        var outside = Object.assign({ pane: 'campusAreas' }, OUTSIDE_STYLE);
        L.polygon([WORLD].concat(data.boundary), outside).addTo(areaLayer);
      }
      var drawn = 0;
      data.areas.forEach(function (area) {
        var style = area && AREA_STYLES[area.kind];
        if (!style || !Array.isArray(area.points) || area.points.length < 3) return;
        var rings = Array.isArray(area.holes) ? [area.points].concat(area.holes) : area.points;
        var shape = L.polygon(rings, Object.assign({ pane: 'campusAreas' }, style));
        if (area.name) shape.bindTooltip(area.name, { sticky: true });
        shape.addTo(areaLayer);
        drawn += 1;
      });
      return drawn;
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
      showAreas: showAreas,
      focusPlace: focusPlace,
      drawRoute: drawRoute,
      clearRoute: clearRoute,
      leafletMap: map
    };
  }

  return { create: create, UTD_CENTER: UTD_CENTER, CAMPUS_BOUNDS: CAMPUS_BOUNDS, ATTRIBUTION: ATTRIBUTION };
});
