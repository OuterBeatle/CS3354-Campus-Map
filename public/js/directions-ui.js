/*
 * Owner: Part D (walking directions).
 * Directions panel: pick a start and end place, call GET /api/route?from=...&to=..., then
 * options.onRoute(route), or show "no route found" (FR-10, FR-11). The step list follows the
 * compass-heading directions in Arsh Heer's demo (CampusCompass_Demo/index.html).
 *
 * options: { onRoute(route), onClear(), fetch? }  (fetch is for tests)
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

  var MESSAGES = {
    pickBoth: 'Pick both a starting place and a destination.',
    failed: 'Directions are not working right now. Please try again.',
    approximate: 'Approximate route along the main campus walkways. Follow posted signs on campus.',
    chooseStart: 'Now choose where you are starting from, then press "Get directions".',
    chooseEnd: 'Now choose where you are going, then press "Get directions".',
    unavailable: 'Walking directions to this place are not available yet. Choose another place, or try again later.',
    unavailableFrom: 'Walking directions from this place are not available yet. Choose another place, or try again later.'
  };

  function create(element, options) {
    if (!element || typeof element.appendChild !== 'function') {
      throw new TypeError('DirectionsUI.create needs a container element');
    }
    options = options || {};
    var onRoute = typeof options.onRoute === 'function' ? options.onRoute : function () {};
    var onClear = typeof options.onClear === 'function' ? options.onClear : function () {};
    var doFetch = options.fetch || (typeof fetch === 'function' ? fetch.bind(null) : null);
    var doc = element.ownerDocument;
    var prefix = element.id || 'directions';
    var requestNumber = 0;

    function make(tag, attrs, text) {
      var node = doc.createElement(tag);
      Object.keys(attrs || {}).forEach(function (key) {
        if (key === 'className') node.className = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
      if (text !== undefined) node.textContent = text;
      return node;
    }

    element.classList.add('directions-ui');
    element.replaceChildren();

    var heading = make('h2', { className: 'directions-title' }, 'Walking directions');
    var form = make('form', { className: 'directions-form' });
    var fromLabel = make('label', { for: prefix + '-from' }, 'From');
    var fromSelect = make('select', { id: prefix + '-from', className: 'directions-from' });
    var toLabel = make('label', { for: prefix + '-to' }, 'To');
    var toSelect = make('select', { id: prefix + '-to', className: 'directions-to' });
    var buttons = make('div', { className: 'directions-buttons' });
    var go = make('button', { type: 'submit', className: 'directions-go' }, 'Get directions');
    var clear = make('button', { type: 'button', className: 'directions-clear' }, 'Clear route');
    var swap = make('button', { type: 'button', className: 'directions-swap', 'aria-label': 'Swap start and destination' }, 'Swap ⇅');
    var output = make('div', { className: 'directions-output', 'aria-live': 'polite' });

    buttons.appendChild(go);
    buttons.appendChild(swap);
    buttons.appendChild(clear);
    [fromLabel, fromSelect, toLabel, toSelect, buttons].forEach(function (n) { form.appendChild(n); });
    element.appendChild(heading);
    element.appendChild(form);
    element.appendChild(output);

    function fillSelect(selectEl, places) {
      selectEl.replaceChildren();
      selectEl.appendChild(make('option', { value: '' }, 'Choose a place'));
      places.forEach(function (place) {
        selectEl.appendChild(make('option', { value: place.id }, place.name));
      });
    }

    function showMessage(text) {
      output.replaceChildren(make('p', { className: 'directions-message', role: 'alert' }, text));
    }

    function showPrompt(text) {
      output.replaceChildren(make('p', { className: 'directions-prompt' }, text));
    }

    var destinationsRequest = null;
    function loadDestinations() {
      if (!destinationsRequest) {
        destinationsRequest = Promise.resolve()
          .then(function () { return doFetch('/api/route/destinations'); })
          .then(function (response) { return response.ok ? response.json() : null; })
          .catch(function () { return null; });
        destinationsRequest.then(function (list) { if (!list) destinationsRequest = null; }); // retry next time
      }
      return destinationsRequest;
    }

    // UC-02 steps 1 and 2: the user asked for directions to (or from) the selected place, so fill in
    // that end and ask for the other one. If the other end is already chosen, get the route straight away.
    // Alternate flow A1: that place is not on the walkway network.
    function setDestination(place) {
      return setEnd(place, toSelect, fromSelect, MESSAGES.chooseStart, MESSAGES.unavailable);
    }

    function setStart(place) {
      return setEnd(place, fromSelect, toSelect, MESSAGES.chooseEnd, MESSAGES.unavailableFrom);
    }

    function setEnd(place, chosenSelect, otherSelect, promptText, unavailableText) {
      var mine = ++requestNumber;
      onClear();
      chosenSelect.value = place && place.id ? place.id : '';
      if (!doFetch) {
        showMessage(MESSAGES.failed);
        return Promise.resolve(false);
      }
      return loadDestinations().then(function (list) {
        if (mine !== requestNumber) return false;
        if (!list) {
          showMessage(MESSAGES.failed);
          return false;
        }
        if (list.indexOf(chosenSelect.value) === -1) {
          showMessage(unavailableText);
          return false;
        }
        if (otherSelect.value && otherSelect.value !== chosenSelect.value) {
          return Promise.resolve(getDirections()).then(function () { return true; });
        }
        showPrompt(promptText);
        otherSelect.focus();
        return true;
      });
    }

    function showRoute(route) {
      output.replaceChildren();
      output.appendChild(make('p', { className: 'directions-summary' },
        'About ' + route.distanceMeters + ' m, ' + route.minutes + (route.minutes === 1 ? ' minute' : ' minutes') + ' on foot.'));
      var steps = make('ol', { className: 'directions-steps' });
      (route.steps || []).forEach(function (step) { steps.appendChild(make('li', null, step)); });
      output.appendChild(steps);
      output.appendChild(make('p', { className: 'directions-note' }, MESSAGES.approximate));
    }

    function clearRoute() {
      requestNumber++;
      output.replaceChildren();
      onClear();
    }

    function getDirections() {
      var from = fromSelect.value;
      var to = toSelect.value;
      if (!from || !to) {
        showMessage(MESSAGES.pickBoth);
        return Promise.resolve();
      }
      if (!doFetch) {
        showMessage(MESSAGES.failed);
        return Promise.resolve();
      }
      var mine = ++requestNumber;
      var url = '/api/route?from=' + encodeURIComponent(from) + '&to=' + encodeURIComponent(to);
      return Promise.resolve()
        .then(function () { return doFetch(url); })
        .then(function (response) {
          return response.json().then(function (body) { return { response: response, body: body }; });
        })
        .then(function (answer) {
          if (mine !== requestNumber) return;
          if (!answer.response.ok) {
            onClear(); // don't leave an old route on the map next to a "no route" message
            showMessage((answer.body && answer.body.error) || MESSAGES.failed);
            return;
          }
          showRoute(answer.body);
          onRoute(answer.body);
        })
        .catch(function () {
          if (mine !== requestNumber) return;
          showMessage(MESSAGES.failed);
        });
    }

    // Swaps "From" and "To"; if both are chosen, shows the route the other way straight away.
    function swapEnds() {
      var from = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = from;
      if (fromSelect.value && toSelect.value) return getDirections();
      return Promise.resolve();
    }

    swap.addEventListener('click', function () { swapEnds(); });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      getDirections();
    });
    clear.addEventListener('click', clearRoute);

    fillSelect(fromSelect, []);
    fillSelect(toSelect, []);

    return {
      setPlaces: function (places) {
        var list = (Array.isArray(places) ? places.slice() : []).sort(function (a, b) {
          return a.name.localeCompare(b.name);
        });
        fillSelect(fromSelect, list);
        fillSelect(toSelect, list);
      },
      getDirections: getDirections,
      setDestination: setDestination,
      setStart: setStart,
      swap: swapEnds,
      clear: clearRoute,
      element: element
    };
  }

  return { create: create, MESSAGES: MESSAGES };
});
