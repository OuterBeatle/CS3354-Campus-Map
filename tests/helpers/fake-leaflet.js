'use strict';
// A small stand-in for Leaflet so map code can be tested without a real browser.
// It records what the map was asked to do.

function createFakeLeaflet() {
  const calls = { views: [], fits: [], markers: [], circles: [], lines: [], polygons: [], icons: [], panes: {}, removed: [] };

  function layer(kind, extra = {}) {
    return Object.assign({
      kind,
      addTo(target) { this.addedTo = target; return this; },
    }, extra);
  }

  const L = {
    calls,
    map(element, options) {
      const m = {
        element,
        options,
        setView(center, zoom) { calls.views.push({ center, zoom }); return m; },
        fitBounds(bounds, opts) { calls.fits.push({ bounds, opts }); return m; },
        removeLayer(l) { calls.removed.push(l); l.removed = true; return m; },
        createPane(name) { calls.panes[name] = { style: {} }; return calls.panes[name]; },
      };
      calls.map = m;
      return m;
    },
    tileLayer(url, options) {
      calls.tiles = { url, options };
      return layer('tiles');
    },
    layerGroup() {
      const group = layer('group', {
        layers: [],
        clearLayers() { this.layers = []; return this; },
      });
      calls.group = group;
      return group;
    },
    marker(latlng, options) {
      const handlers = {};
      const marker = layer('marker', {
        latlng,
        options,
        bindTooltip(text) { this.tooltip = text; return this; },
        openTooltip() { this.tooltipOpen = true; return this; },
        on(name, fn) { handlers[name] = fn; return this; },
        fire(name) { if (handlers[name]) handlers[name](); },
        addTo(target) { this.addedTo = target; if (target.layers) target.layers.push(this); return this; },
      });
      calls.markers.push(marker);
      return marker;
    },
    circleMarker(latlng, options) {
      const c = layer('circle', { latlng, options, bindTooltip(text) { this.tooltip = text; return this; } });
      calls.circles.push(c);
      return c;
    },
    polygon(rings, options) {
      const shape = layer('polygon', {
        rings,
        options,
        bindTooltip(text, opts) { this.tooltip = text; this.tooltipOptions = opts; return this; },
        addTo(target) { this.addedTo = target; if (target.layers) target.layers.push(this); return this; },
      });
      calls.polygons.push(shape);
      return shape;
    },
    divIcon(options) {
      const icon = { kind: 'divIcon', options };
      calls.icons.push(icon);
      return icon;
    },
    polyline(points, options) {
      const line = layer('line', { points, options });
      calls.lines.push(line);
      return line;
    },
  };
  return L;
}

module.exports = { createFakeLeaflet };
