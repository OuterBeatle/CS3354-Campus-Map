/**
 * @jest-environment jsdom
 */
// Tests for public/js/search-ui.js (Part C). Written by Jay after Part C was left open.

const SearchUI = require('../../public/js/search-ui');

const LIB = { id: 'mc', name: 'Eugene McDermott Library', category: 'library' };
const ECSS = { id: 'ecss', name: 'Engineering and Computer Science South', category: 'academic' };

function reply(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });
}

function setup(fetchImpl) {
  document.body.innerHTML = '<section id="search"></section>';
  const onSelect = jest.fn();
  const fetch = jest.fn(fetchImpl || (() => reply(200, [LIB, ECSS])));
  const ui = SearchUI.create(document.getElementById('search'), { onSelect, fetch, delayMs: 0 });
  const $ = (sel) => document.querySelector(sel);
  return { ui, onSelect, fetch, $ };
}

const flush = () => new Promise((r) => setTimeout(r, 0));

describe('public/js/search-ui.js', () => {
  test('needs a container', () => {
    expect(() => SearchUI.create(null)).toThrow(TypeError);
  });

  test('builds a labelled search box, category list, clear button and status line', () => {
    const { $ } = setup();
    expect($('label[for="search-input"]').textContent).toBe('Find a place');
    expect($('#search-category').options).toHaveLength(SearchUI.CATEGORIES.length);
    expect($('.search-clear').textContent).toBe('Clear');
    expect($('#search-status').getAttribute('role')).toBe('status');
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.hint);
  });

  test('typing searches the server and lists results (FR-02, FR-03)', async () => {
    const { $, fetch } = setup();
    $('#search-input').value = 'lib';
    $('#search-input').dispatchEvent(new Event('input'));
    await new Promise((r) => setTimeout(r, 5));
    await flush();
    expect(fetch).toHaveBeenCalledWith('/api/search?q=lib&category=');
    const buttons = document.querySelectorAll('.search-result');
    expect(buttons).toHaveLength(2);
    expect(buttons[0].querySelector('.search-result-name').textContent).toBe(LIB.name);
    expect($('#search-status').textContent).toBe('2 places found.');
  });

  test('picking a result calls onSelect with that place', async () => {
    const { ui, $, onSelect } = setup();
    $('#search-input').value = 'lib';
    await ui.search();
    document.querySelectorAll('.search-result')[1].click();
    expect(onSelect).toHaveBeenCalledWith(ECSS);
  });

  test('changing the category searches with it (FR-06)', async () => {
    const { $, fetch } = setup(() => reply(200, [LIB]));
    $('#search-category').value = 'library';
    $('#search-category').dispatchEvent(new Event('change'));
    await flush(); await flush();
    expect(fetch).toHaveBeenCalledWith('/api/search?q=&category=library');
    expect($('#search-status').textContent).toBe('1 place found.');
  });

  test('no matches shows the "no results" message (FR-08)', async () => {
    const { ui, $ } = setup(() => reply(200, []));
    $('#search-input').value = 'zzzz';
    await ui.search();
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.noResults);
    expect($('#search-status').classList.contains('search-error')).toBe(true);
  });

  test('a category with no places suggests another category (UC-03 A1)', async () => {
    const { ui, $ } = setup(() => reply(200, []));
    $('#search-category').value = 'dining';
    await ui.search();
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.noFilterResults);
  });

  test('the server message is shown for a bad search (QR-05)', async () => {
    const { ui, $ } = setup(() => reply(400, { error: 'Searches need at least one letter or number.' }));
    $('#search-input').value = '%%%';
    await ui.search();
    expect($('#search-status').textContent).toBe('Searches need at least one letter or number.');
    expect(document.querySelectorAll('.search-result')).toHaveLength(0);
  });

  test('pressing Enter on an empty box shows a message and does not call the server (QR-05)', async () => {
    const { $, fetch } = setup();
    $('.search-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await flush();
    expect(fetch).not.toHaveBeenCalled();
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.empty);
  });

  test('a network failure shows a "try again" message', async () => {
    const { ui, $ } = setup(() => Promise.reject(new Error('offline')));
    $('#search-input').value = 'lib';
    await ui.search();
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.failed);
  });

  test('Clear empties the box, the list and the category, and focuses the box (FR-07)', async () => {
    const { ui, $ } = setup();
    $('#search-input').value = 'lib';
    $('#search-category').value = 'library';
    await ui.search();
    $('.search-clear').click();
    expect($('#search-input').value).toBe('');
    expect($('#search-category').value).toBe('');
    expect(document.querySelectorAll('.search-result')).toHaveLength(0);
    expect($('#search-status').textContent).toBe(SearchUI.MESSAGES.hint);
    expect(document.activeElement).toBe($('#search-input'));
  });

  test('an older answer that arrives late is ignored', async () => {
    let first;
    const fetch = jest.fn()
      .mockImplementationOnce(() => new Promise((r) => { first = r; }))
      .mockImplementationOnce(() => reply(200, [ECSS]));
    const { ui, $ } = setup(fetch);
    $('#search-input').value = 'l';
    const slow = ui.search();
    $('#search-input').value = 'ecss';
    await ui.search();
    first({ ok: true, status: 200, json: () => Promise.resolve([LIB]) });
    await slow;
    expect(ui.results()).toEqual([ECSS]);
  });

  test('hideResults hides the list; showResults shows it and focuses the picked result (QR-04)', async () => {
    const { ui, $ } = setup();
    $('#search-input').value = 'lib';
    await ui.search();
    document.querySelectorAll('.search-result')[1].click();
    ui.hideResults();
    expect($('#search-results').hidden).toBe(true);
    ui.showResults();
    expect($('#search-results').hidden).toBe(false);
    expect(document.activeElement).toBe(document.querySelectorAll('.search-result')[1]);
  });

  test('showResults with nothing listed focuses the search box', () => {
    const { ui, $ } = setup();
    ui.showResults();
    expect(document.activeElement).toBe($('#search-input'));
  });

  test('place names are shown as text, never as HTML', async () => {
    const { ui, $ } = setup(() => reply(200, [{ id: 'x', name: '<img src=x onerror=alert(1)>', category: 'academic' }]));
    $('#search-input').value = 'x';
    await ui.search();
    expect(document.querySelector('.search-result img')).toBeNull();
    expect(document.querySelector('.search-result-name').textContent).toBe('<img src=x onerror=alert(1)>');
  });
});
