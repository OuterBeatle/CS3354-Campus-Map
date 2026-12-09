/*
 * Owner: Part C (search and filter). Written by Jay after Part C was left open.
 * Search box, category filter, results list, clear button, and "no results" message (FR-02, FR-03, FR-06,
 * FR-07, FR-08, QR-05). Calls GET /api/search?q=...&category=... . Clicking or pressing Enter on a result
 * calls options.onSelect(place). showResults() moves keyboard focus back to the results list (QR-04).
 *
 * options: { onSelect(place), fetch?, delayMs? }  (fetch and delayMs are for tests)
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

  // Same categories as server/search.js and server/database.js.
  var CATEGORIES = [
    { value: '', label: 'All categories' },
    { value: 'academic', label: 'Academic buildings' },
    { value: 'library', label: 'Library' },
    { value: 'dining', label: 'Dining' },
    { value: 'facilities', label: 'Facilities and services' },
    { value: 'parking', label: 'Parking' },
    { value: 'residential', label: 'Housing' }
  ];

  var MESSAGES = {
    hint: 'Type a building name or code, like "library" or "ECSS", or pick a category.',
    noResults: 'No places match your search. Check the spelling or try a building code like "ECSS".',
    noFilterResults: 'No places are in this category yet. Try choosing another category.',
    failed: 'Search is not working right now. Please try again.',
    searching: 'Searching...',
    empty: 'Type a place name or keyword, or pick a category.'
  };

  function create(element, options) {
    if (!element || typeof element.appendChild !== 'function') {
      throw new TypeError('SearchUI.create needs a container element');
    }
    options = options || {};
    var onSelect = typeof options.onSelect === 'function' ? options.onSelect : function () {};
    var doFetch = options.fetch || (typeof fetch === 'function' ? fetch.bind(null) : null);
    var delayMs = typeof options.delayMs === 'number' ? options.delayMs : 250;
    var doc = element.ownerDocument;
    var prefix = element.id || 'search';
    var results = [];
    var selectedId = null;
    var timer = null;
    var requestNumber = 0;

    function make(tag, attrs, text) {
      var node = doc.createElement(tag);
      Object.keys(attrs || {}).forEach(function (key) {
        if (key === 'className') node.className = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
      if (text !== undefined) node.textContent = text; // never innerHTML
      return node;
    }

    element.classList.add('search-ui');
    element.replaceChildren();

    var form = make('form', { className: 'search-form', role: 'search' });
    var label = make('label', { for: prefix + '-input', className: 'search-label' }, 'Find a place');
    var row = make('div', { className: 'search-row' });
    var input = make('input', {
      id: prefix + '-input', type: 'search', className: 'search-input', autocomplete: 'off',
      maxlength: '100', placeholder: 'Building name or code', 'aria-describedby': prefix + '-status'
    });
    var clear = make('button', { type: 'button', className: 'search-clear' }, 'Clear');
    var catLabel = make('label', { for: prefix + '-category', className: 'search-label' }, 'Category');
    var select = make('select', { id: prefix + '-category', className: 'search-category' });
    CATEGORIES.forEach(function (c) { select.appendChild(make('option', { value: c.value }, c.label)); });
    var status = make('p', { id: prefix + '-status', className: 'search-status', role: 'status', 'aria-live': 'polite' }, MESSAGES.hint);
    var list = make('ul', { id: prefix + '-results', className: 'search-results', 'aria-label': 'Search results' });

    row.appendChild(input);
    row.appendChild(clear);
    form.appendChild(label);
    form.appendChild(row);
    form.appendChild(catLabel);
    form.appendChild(select);
    element.appendChild(form);
    element.appendChild(status);
    element.appendChild(list);

    function setStatus(text, isError) {
      status.textContent = text;
      status.classList.toggle('search-error', Boolean(isError));
    }

    function renderResults(places) {
      results = places;
      list.replaceChildren();
      places.forEach(function (place) {
        var item = make('li');
        var button = make('button', { type: 'button', className: 'search-result', 'data-id': place.id });
        button.appendChild(make('span', { className: 'search-result-name' }, place.name));
        button.appendChild(make('span', { className: 'search-result-category' }, place.category));
        button.addEventListener('click', function () {
          selectedId = place.id;
          onSelect(place);
        });
        item.appendChild(button);
        list.appendChild(item);
      });
      if (places.length === 0) {
        // UC-03 alternate flow A1: a category on its own found nothing, so suggest another category.
        setStatus(input.value.trim() === '' && select.value ? MESSAGES.noFilterResults : MESSAGES.noResults, true);
      }
      else setStatus(places.length === 1 ? '1 place found.' : places.length + ' places found.', false);
    }

    // explicit: the user pressed Enter, so an empty search gets a message instead of quietly resetting.
    function runSearch(explicit) {
      clearTimeout(timer);
      var q = input.value.trim();
      var category = select.value;
      if (q === '' && category === '') {
        reset(false);
        if (explicit === true) setStatus(MESSAGES.empty, true);
        return Promise.resolve();
      }
      if (!doFetch) {
        setStatus(MESSAGES.failed, true);
        return Promise.resolve();
      }
      var mine = ++requestNumber;
      setStatus(MESSAGES.searching, false);
      var url = '/api/search?q=' + encodeURIComponent(q) + '&category=' + encodeURIComponent(category);
      return Promise.resolve()
        .then(function () { return doFetch(url); })
        .then(function (response) {
          return response.json().then(function (body) { return { response: response, body: body }; });
        })
        .then(function (answer) {
          if (mine !== requestNumber) return; // a newer search already started
          if (!answer.response.ok) {
            results = [];
            list.replaceChildren();
            setStatus((answer.body && answer.body.error) || MESSAGES.failed, true);
            return;
          }
          renderResults(Array.isArray(answer.body) ? answer.body : []);
        })
        .catch(function () {
          if (mine !== requestNumber) return;
          setStatus(MESSAGES.failed, true);
        });
    }

    function scheduleSearch() {
      clearTimeout(timer);
      timer = setTimeout(runSearch, delayMs);
    }

    function reset(focusInput) {
      clearTimeout(timer);
      requestNumber++;
      results = [];
      selectedId = null;
      list.replaceChildren();
      setStatus(MESSAGES.hint, false);
      if (focusInput) input.focus();
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      runSearch(true);
    });
    input.addEventListener('input', scheduleSearch);
    select.addEventListener('change', function () { runSearch(); });
    clear.addEventListener('click', function () {
      input.value = '';
      select.value = '';
      reset(true); // FR-07
    });

    return {
      search: function () { return runSearch(true); },
      showResults: function () {
        list.hidden = false;
        status.hidden = false;
        var buttons = list.querySelectorAll('.search-result');
        var target = null;
        for (var i = 0; i < buttons.length; i++) {
          if (buttons[i].getAttribute('data-id') === selectedId) target = buttons[i];
        }
        (target || buttons[0] || input).focus();
      },
      hideResults: function () {
        list.hidden = true;
        status.hidden = true;
      },
      results: function () { return results.slice(); },
      element: element
    };
  }

  return { create: create, CATEGORIES: CATEGORIES, MESSAGES: MESSAGES };
});
