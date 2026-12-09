/*
 * Owner: Jay (Part A).
 * Place details panel (FR-05, FR-09, UC-04). Part of the Map renderer component (P2 section 6.3).
 *
 * Usage:
 *   const panel = DetailsPanel.create(document.getElementById('details'), {
 *     onBack: () => { panel.hide(); searchUi.showResults(); }
 *   });
 *   panel.show(place);   // place = { name, category, address?, description?, ... }
 *
 * Works as a plain <script> in the browser (sets window.DetailsPanel) and with
 * require() in Jest. No build step.
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.DetailsPanel = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Fields shown under the name, in this order. Missing or blank ones are left out (FR-05: "available" details).
  var FIELDS = [
    { key: 'category', label: 'Category' },
    { key: 'address', label: 'Address' },
    { key: 'description', label: 'Description' }
  ];

  var NO_DETAILS_MESSAGE = 'No other details are available for this place.';

  function hasText(value) {
    return typeof value === 'string' && value.trim() !== '';
  }

  function create(container, options) {
    if (!container || typeof container.appendChild !== 'function') {
      throw new TypeError('DetailsPanel.create needs a container element');
    }
    var onBack = options && typeof options.onBack === 'function' ? options.onBack : function () {};
    // Optional: when given, the panel shows a "Directions to here" button (UC-02 step 1).
    var onDirections = options && typeof options.onDirections === 'function' ? options.onDirections : null;
    // Optional: when given, the panel also shows a "Directions from here" button.
    var onDirectionsFrom = options && typeof options.onDirectionsFrom === 'function' ? options.onDirectionsFrom : null;
    var doc = container.ownerDocument;
    var titleId = (container.id || 'details') + '-title';
    var current = null;

    container.classList.add('details-panel');
    container.setAttribute('role', 'region');
    container.setAttribute('aria-labelledby', titleId);
    container.hidden = true;

    function make(tag, className, text) {
      var node = doc.createElement(tag);
      if (className) node.className = className;
      // textContent, never innerHTML, so data from the file can't inject markup.
      if (text !== undefined) node.textContent = text;
      return node;
    }

    function render(place) {
      container.replaceChildren();

      var back = make('button', 'details-back', '← Back to results');
      back.type = 'button';
      back.addEventListener('click', function () { onBack(); });

      var title = make('h2', 'details-title', place.name.trim());
      title.id = titleId;
      title.tabIndex = -1; // lets show() move keyboard focus here (QR-04)

      container.appendChild(back);
      container.appendChild(title);

      var list = make('dl', 'details-fields');
      FIELDS.forEach(function (field) {
        if (hasText(place[field.key])) {
          list.appendChild(make('dt', null, field.label));
          list.appendChild(make('dd', 'details-' + field.key, place[field.key].trim()));
        }
      });

      if (list.children.length > 0) container.appendChild(list);
      if (!hasText(place.address) && !hasText(place.description)) {
        container.appendChild(make('p', 'details-empty', NO_DETAILS_MESSAGE));
      }
      if (onDirections || onDirectionsFrom) {
        var actions = make('div', 'details-actions');
        if (onDirections) {
          var directions = make('button', 'details-directions', 'Directions to here');
          directions.type = 'button';
          directions.addEventListener('click', function () { onDirections(current); });
          actions.appendChild(directions);
        }
        if (onDirectionsFrom) {
          var directionsFrom = make('button', 'details-directions-from', 'Directions from here');
          directionsFrom.type = 'button';
          directionsFrom.addEventListener('click', function () { onDirectionsFrom(current); });
          actions.appendChild(directionsFrom);
        }
        container.appendChild(actions);
      }
      return title;
    }

    function show(place) {
      if (!place || !hasText(place.name)) {
        throw new TypeError('DetailsPanel.show needs a place with a name');
      }
      current = place;
      var title = render(place);
      container.hidden = false;
      title.focus();
    }

    function hide() {
      container.hidden = true;
      current = null;
    }

    container.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !container.hidden) {
        event.preventDefault();
        onBack();
      }
    });

    return {
      show: show,
      hide: hide,
      isOpen: function () { return !container.hidden; },
      currentPlace: function () { return current; },
      element: container
    };
  }

  return { create: create, NO_DETAILS_MESSAGE: NO_DETAILS_MESSAGE };
});
