/**
 * @jest-environment jsdom
 */
// Tests for public/js/directions-ui.js (Part D).

const DirectionsUI = require('../../public/js/directions-ui');

const PLACES = [
  { id: 'mc', name: 'Eugene McDermott Library' },
  { id: 'ecss', name: 'Engineering and Computer Science South' },
];
const ROUTE = { points: [[1, 2], [3, 4]], distanceMeters: 286, minutes: 4, steps: ['Start at ECSS.', 'Arrive at the library.'] };

function reply(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) });
}

function setup(fetchImpl) {
  document.body.innerHTML = '<section id="directions"></section>';
  const onRoute = jest.fn();
  const onClear = jest.fn();
  const fetch = jest.fn(fetchImpl || (() => reply(200, ROUTE)));
  const ui = DirectionsUI.create(document.getElementById('directions'), { onRoute, onClear, fetch });
  ui.setPlaces(PLACES);
  const $ = (sel) => document.querySelector(sel);
  const pick = (from, to) => { $('#directions-from').value = from; $('#directions-to').value = to; };
  return { ui, onRoute, onClear, fetch, $, pick };
}

describe('public/js/directions-ui.js', () => {
  test('needs a container', () => {
    expect(() => DirectionsUI.create(undefined)).toThrow(TypeError);
  });

  test('setPlaces fills both lists, sorted by name, after a "Choose a place" option', () => {
    const { $ } = setup();
    const names = [...$('#directions-from').options].map((o) => o.textContent);
    expect(names).toEqual(['Choose a place', 'Engineering and Computer Science South', 'Eugene McDermott Library']);
    expect($('#directions-to').options).toHaveLength(3);
  });

  test('setPlaces with nothing leaves just the placeholder', () => {
    const { ui, $ } = setup();
    ui.setPlaces(null);
    expect($('#directions-from').options).toHaveLength(1);
  });

  test('asks for both places before calling the server', async () => {
    const { ui, $, fetch } = setup();
    await ui.getDirections();
    expect(fetch).not.toHaveBeenCalled();
    expect($('.directions-message').textContent).toBe(DirectionsUI.MESSAGES.pickBoth);
  });

  test('shows the route and its steps, and hands it to the map (FR-10)', async () => {
    const { ui, $, fetch, onRoute, pick } = setup();
    pick('ecss', 'mc');
    await ui.getDirections();
    expect(fetch).toHaveBeenCalledWith('/api/route?from=ecss&to=mc');
    expect($('.directions-summary').textContent).toBe('About 286 m, 4 minutes on foot.');
    expect([...document.querySelectorAll('.directions-steps li')].map((li) => li.textContent)).toEqual(ROUTE.steps);
    expect(onRoute).toHaveBeenCalledWith(ROUTE);
  });

  test('says "1 minute", not "1 minutes"', async () => {
    const { ui, $, pick } = setup(() => reply(200, { ...ROUTE, minutes: 1 }));
    pick('ecss', 'mc');
    await ui.getDirections();
    expect($('.directions-summary').textContent).toBe('About 286 m, 1 minute on foot.');
  });

  test('shows the server\'s "no route found" message and clears the old line (FR-11)', async () => {
    const { ui, $, onRoute, onClear, pick } = setup(() => reply(404, { error: 'No walking route found between these places.' }));
    pick('ecss', 'mc');
    await ui.getDirections();
    expect($('.directions-message').textContent).toBe('No walking route found between these places.');
    expect($('.directions-message').getAttribute('role')).toBe('alert');
    expect(onRoute).not.toHaveBeenCalled();
    expect(onClear).toHaveBeenCalled();
  });

  test('a network failure shows a "try again" message', async () => {
    const { ui, $, pick } = setup(() => Promise.reject(new Error('offline')));
    pick('ecss', 'mc');
    await ui.getDirections();
    expect($('.directions-message').textContent).toBe(DirectionsUI.MESSAGES.failed);
  });

  test('the form button runs it too', async () => {
    const { $, fetch, pick } = setup();
    pick('ecss', 'mc');
    $('.directions-form').dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((r) => setTimeout(r, 0));
    expect(fetch).toHaveBeenCalled();
  });

  describe('setDestination: directions to the selected place (UC-02)', () => {
    const answers = (list) => (url) => (url === '/api/route/destinations' ? reply(200, list) : reply(200, ROUTE));

    test('fills in "To", asks for a starting place and focuses "From" (steps 1 and 2)', async () => {
      const { ui, $, fetch } = setup(answers(['mc', 'ecss']));
      await expect(ui.setDestination(PLACES[0])).resolves.toBe(true);
      expect($('#directions-to').value).toBe('mc');
      expect($('.directions-prompt').textContent).toBe(DirectionsUI.MESSAGES.chooseStart);
      expect(document.activeElement).toBe($('#directions-from'));
      await ui.setDestination(PLACES[1]);
      expect(fetch.mock.calls.filter(([u]) => u === '/api/route/destinations')).toHaveLength(1); // asked once
    });

    test('says directions are not available for a place off the walkway network (A1)', async () => {
      const { ui, $, onClear } = setup(answers(['ecss']));
      await expect(ui.setDestination(PLACES[0])).resolves.toBe(false);
      expect($('.directions-message').textContent).toBe(DirectionsUI.MESSAGES.unavailable);
      expect(onClear).toHaveBeenCalled();
    });

    test('shows a "try again" message when the list cannot be loaded, and asks again next time', async () => {
      const fetch = jest.fn()
        .mockImplementationOnce(() => reply(500, {}))
        .mockImplementation(answers(['mc']));
      const { ui, $ } = setup(fetch);
      await expect(ui.setDestination(PLACES[0])).resolves.toBe(false);
      expect($('.directions-message').textContent).toBe(DirectionsUI.MESSAGES.failed);
      await new Promise((r) => setTimeout(r, 0));
      await expect(ui.setDestination(PLACES[0])).resolves.toBe(true);
    });

    test('then "Get directions" runs with the starting place the user picks (steps 3 and 4)', async () => {
      const { ui, $, fetch, onRoute } = setup(answers(['mc', 'ecss']));
      await ui.setDestination(PLACES[0]);
      $('#directions-from').value = 'ecss';
      await ui.getDirections();
      expect(fetch).toHaveBeenLastCalledWith('/api/route?from=ecss&to=mc');
      expect(onRoute).toHaveBeenCalledWith(ROUTE);
    });
  });

  test('Clear route empties the panel and tells the map', async () => {
    const { ui, $, onClear, pick } = setup();
    pick('ecss', 'mc');
    await ui.getDirections();
    $('.directions-clear').click();
    expect($('.directions-output').children).toHaveLength(0);
    expect(onClear).toHaveBeenCalled();
  });
});
