// Owner: Jay (Part A). Tests for scripts/combine-sections.js.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { combine, clean } = require('../../scripts/combine-sections');

let dir;
beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sections-'));
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});
const put = (name, text) => fs.writeFileSync(path.join(dir, name), text);

test('joins sections in report order, with each person\'s §8 files together', () => {
  put('03_implemented_system.md', '# 3');
  put('01_executive_summary.md', '# 1');
  put('08_kaylee.md', '# 8 Kaylee');
  put('08_jay.md', '# 8 Jay');
  put('09_jay.md', '# 9 Jay');
  put('notes.txt', 'not a section');
  const { text } = combine(dir);
  const order = ['# 1', '# 3', '# 8 Jay', '# 8 Kaylee', '# 9 Jay'].map((h) => text.indexOf(h));
  expect(order.every((pos) => pos >= 0)).toBe(true);
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  expect(text).not.toContain('not a section');
});

test('lists missing sections and leftover TODO lines', () => {
  put('01_executive_summary.md', '# 1\n\nTODO: write this');
  const { missing, todos } = combine(dir);
  expect(missing).toContain('02_final_scope.md');
  expect(missing).toContain('08_*');
  expect(missing).not.toContain('01_executive_summary.md');
  expect(todos).toEqual(['01_executive_summary.md:3: TODO: write this']);
});

test('clean() drops writer notes but keeps the content', () => {
  expect(clean('# 3\n\nOwner: Jay (Part A).\n<!-- note\nmore -->\nReal text\n\n\n\nMore')).toBe('# 3\n\nReal text\n\nMore');
});
