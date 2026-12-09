/**
 * @jest-environment jsdom
 */
// Owner: Jay (Part A). Tests for public/js/details-panel.js (FR-05, FR-09, QR-03, QR-04).

const fs = require('fs');
const path = require('path');
const DetailsPanel = require('../../public/js/details-panel');

const ECSS = {
  id: 'ecss',
  name: 'Engineering and Computer Science South',
  category: 'academic',
  lat: 32.9864,
  lng: -96.7503,
  address: '800 W Campbell Rd, Richardson, TX 75080',
  description: 'Classrooms, computer labs, and offices for the Jonsson School.'
};

let container;
let onBack;
let panel;

beforeEach(() => {
  document.body.innerHTML = '<section id="details"></section>';
  container = document.getElementById('details');
  onBack = jest.fn();
  panel = DetailsPanel.create(container, { onBack });
});

const text = (selector) => container.querySelector(selector)?.textContent;
const labels = () => [...container.querySelectorAll('dt')].map((dt) => dt.textContent);

describe('creating the panel', () => {
  test('starts hidden and empty', () => {
    expect(container.hidden).toBe(true);
    expect(panel.isOpen()).toBe(false);
    expect(panel.currentPlace()).toBeNull();
    expect(container.children).toHaveLength(0);
  });

  test('is a labelled region for screen readers', () => {
    expect(container.getAttribute('role')).toBe('region');
    expect(container.getAttribute('aria-labelledby')).toBe('details-title');
    expect(container.classList.contains('details-panel')).toBe(true);
  });

  test('uses "details" in the title id when the container has no id', () => {
    const bare = document.createElement('div');
    DetailsPanel.create(bare).show(ECSS);
    expect(bare.querySelector('h2').id).toBe('details-title');
  });

  test('throws without a container element', () => {
    expect(() => DetailsPanel.create()).toThrow(TypeError);
    expect(() => DetailsPanel.create(null)).toThrow(TypeError);
    expect(() => DetailsPanel.create({})).toThrow(TypeError);
  });
});

describe('showing a place (FR-05, FR-09)', () => {
  test('shows the name, category, address, and description', () => {
    panel.show(ECSS);
    expect(container.hidden).toBe(false);
    expect(panel.isOpen()).toBe(true);
    expect(text('h2')).toBe(ECSS.name);
    expect(labels()).toEqual(['Category', 'Address', 'Description']);
    expect(text('.details-category')).toBe('academic');
    expect(text('.details-address')).toBe(ECSS.address);
    expect(text('.details-description')).toBe(ECSS.description);
    expect(container.querySelector('.details-empty')).toBeNull();
    expect(panel.currentPlace()).toBe(ECSS);
  });

  test('leaves out fields the place does not have', () => {
    panel.show({ name: 'Parking Structure 3', category: 'parking', address: '2900 Rutford Ave' });
    expect(labels()).toEqual(['Category', 'Address']);
    expect(container.querySelector('.details-description')).toBeNull();
    expect(container.querySelector('.details-empty')).toBeNull();
  });

  test('treats blank and non-text fields as missing', () => {
    panel.show({ name: 'Visitor Center', category: '  ', address: 42, description: '\n\t' });
    expect(container.querySelector('dl')).toBeNull();
    expect(text('.details-empty')).toBe(DetailsPanel.NO_DETAILS_MESSAGE);
  });

  test('says so when only the name and category are known', () => {
    panel.show({ name: 'Plinth', category: 'landmark' });
    expect(labels()).toEqual(['Category']);
    expect(text('.details-empty')).toBe(DetailsPanel.NO_DETAILS_MESSAGE);
  });

  test('trims extra spaces from the data', () => {
    panel.show({ name: '  McDermott Library ', category: ' library ', description: ' Main library. ' });
    expect(text('h2')).toBe('McDermott Library');
    expect(text('.details-category')).toBe('library');
    expect(text('.details-description')).toBe('Main library.');
  });

  test('shows markup in the data as plain text instead of running it', () => {
    panel.show({ name: '<img src=x onerror="alert(1)">', category: 'dining', description: '<b>bold</b>' });
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
    expect(text('h2')).toBe('<img src=x onerror="alert(1)">');
    expect(text('.details-description')).toBe('<b>bold</b>');
  });

  test('replaces the previous place completely', () => {
    panel.show(ECSS);
    panel.show({ name: 'Dining Hall West', category: 'dining' });
    expect(text('h2')).toBe('Dining Hall West');
    expect(container.querySelector('.details-address')).toBeNull();
    expect(container.querySelectorAll('h2')).toHaveLength(1);
    expect(container.querySelectorAll('button')).toHaveLength(1);
  });

  test('throws when the place has no name', () => {
    expect(() => panel.show()).toThrow(TypeError);
    expect(() => panel.show({ category: 'dining' })).toThrow(TypeError);
    expect(() => panel.show({ name: '   ' })).toThrow(TypeError);
    expect(container.hidden).toBe(true);
  });

  test('does not change the place object it was given', () => {
    const place = { ...ECSS };
    panel.show(place);
    expect(place).toEqual(ECSS);
  });
});

describe('keyboard use (QR-04)', () => {
  test('moves focus to the place name when shown', () => {
    panel.show(ECSS);
    const title = container.querySelector('h2');
    expect(document.activeElement).toBe(title);
    expect(title.tabIndex).toBe(-1);
  });

  test('the back button is a real button that comes first', () => {
    panel.show(ECSS);
    const button = container.firstElementChild;
    expect(button.tagName).toBe('BUTTON');
    expect(button.type).toBe('button');
    expect(button.textContent).toMatch(/back to results/i);
  });

  test('Escape goes back to the results', () => {
    panel.show(ECSS);
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    container.querySelector('h2').dispatchEvent(event);
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  test('other keys do nothing', () => {
    panel.show(ECSS);
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(onBack).not.toHaveBeenCalled();
  });

  test('Escape does nothing while the panel is hidden', () => {
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onBack).not.toHaveBeenCalled();
  });
});

describe('going back', () => {
  test('clicking "Back to results" calls onBack', () => {
    panel.show(ECSS);
    container.querySelector('.details-back').click();
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('hide() hides the panel and forgets the place', () => {
    panel.show(ECSS);
    panel.hide();
    expect(container.hidden).toBe(true);
    expect(panel.isOpen()).toBe(false);
    expect(panel.currentPlace()).toBeNull();
  });

  test('works without an onBack function', () => {
    const quiet = DetailsPanel.create(document.createElement('div'), { onBack: 'not a function' });
    quiet.show(ECSS);
    expect(() => quiet.element.querySelector('.details-back').click()).not.toThrow();
  });
});

describe('loading as a plain browser script', () => {
  test('sets window.DetailsPanel when there is no module system', () => {
    const source = fs.readFileSync(path.join(__dirname, '../../public/js/details-panel.js'), 'utf8');
    delete window.DetailsPanel;
    // Run the file the way a <script> tag would: no module, no require.
    new Function('module', source).call(window, undefined);
    expect(typeof window.DetailsPanel.create).toBe('function');
  });
});

describe('"Directions to here" (UC-02 step 1)', () => {
  test('is left out when no onDirections function is given', () => {
    panel.show(ECSS);
    expect(container.querySelector('.details-directions')).toBeNull();
  });

  test('calls onDirections with the place being shown', () => {
    const onDirections = jest.fn();
    panel = DetailsPanel.create(container, { onBack, onDirections });
    panel.show(ECSS);
    const button = container.querySelector('.details-directions');
    expect(button.textContent).toBe('Directions to here');
    expect(button.type).toBe('button');
    button.click();
    expect(onDirections).toHaveBeenCalledWith(ECSS);
  });
});

describe('"Directions from here"', () => {
  test('is left out when no onDirectionsFrom function is given', () => {
    panel = DetailsPanel.create(container, { onBack, onDirections: jest.fn() });
    panel.show(ECSS);
    expect(container.querySelector('.details-directions-from')).toBeNull();
    expect(container.querySelector('.details-actions .details-directions')).not.toBeNull();
  });

  test('calls onDirectionsFrom with the place being shown, next to "Directions to here"', () => {
    const onDirections = jest.fn();
    const onDirectionsFrom = jest.fn();
    panel = DetailsPanel.create(container, { onBack, onDirections, onDirectionsFrom });
    panel.show(ECSS);
    const buttons = container.querySelectorAll('.details-actions button');
    expect([...buttons].map((b) => b.textContent)).toEqual(['Directions to here', 'Directions from here']);
    buttons[1].click();
    expect(onDirectionsFrom).toHaveBeenCalledWith(ECSS);
    expect(onDirections).not.toHaveBeenCalled();
    expect(buttons[1].type).toBe('button');
  });

  test('works on its own without "Directions to here"', () => {
    const onDirectionsFrom = jest.fn();
    panel = DetailsPanel.create(container, { onBack, onDirectionsFrom });
    panel.show(ECSS);
    expect(container.querySelector('.details-directions')).toBeNull();
    container.querySelector('.details-directions-from').click();
    expect(onDirectionsFrom).toHaveBeenCalledWith(ECSS);
  });
});
