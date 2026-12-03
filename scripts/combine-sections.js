'use strict';
// Owner: Jay (Part A).
// Joins the report sections in docs/p3/sections/ into one Markdown file, in report order:
//   npm run report   ->   docs/p3/build/P3_Report.md
// It lists sections that are missing and lines that still say TODO, so they can be fixed
// before the final PDF is made.

const fs = require('fs');
const path = require('path');

const SECTIONS_DIR = path.join(__dirname, '..', 'docs', 'p3', 'sections');
const OUT_DIR = path.join(__dirname, '..', 'docs', 'p3', 'build');
const OUT_FILE = path.join(OUT_DIR, 'P3_Report.md');

// Fixed sections, in report order. §8 and §9 have one file per person (08_<name>.md, 09_<name>.md).
const ORDER = [
  '00_cover_and_records.md',
  '00_4_changes_since_p2.md',
  '01_executive_summary.md',
  '02_final_scope.md',
  '03_implemented_system.md',
  '04_testing.md',
  '05_traceability.md',
  '06_limitations.md',
  '07_demo_plan.md',
  '08_*',
  '09_*',
  'appendix_b_clean_clone.md',
  'appendix_c_repo_map.md'
];

function filesFor(entry, available) {
  if (!entry.endsWith('*')) return available.includes(entry) ? [entry] : [];
  const prefix = entry.slice(0, -1);
  return available.filter((f) => f.startsWith(prefix) && f.endsWith('.md')).sort();
}

/** Removes notes meant for writers: HTML comments and "Owner: ..." lines. */
function clean(text) {
  return text
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => !/^Owner: /.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function combine(sectionsDir = SECTIONS_DIR) {
  const available = fs.readdirSync(sectionsDir);
  const missing = [];
  const todos = [];
  const parts = [];

  for (const entry of ORDER) {
    const files = filesFor(entry, available);
    if (files.length === 0) missing.push(entry);
    for (const name of files) {
      const body = clean(fs.readFileSync(path.join(sectionsDir, name), 'utf8'));
      body.split('\n').forEach((line, i) => {
        if (/\bTODO\b/.test(line)) todos.push(`${name}:${i + 1}: ${line.trim()}`);
      });
      parts.push(body);
    }
  }
  return { text: parts.join('\n\n---\n\n') + '\n', missing, todos };
}

if (require.main === module) {
  const { text, missing, todos } = combine();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, text);
  console.log(`Wrote ${path.relative(process.cwd(), OUT_FILE)}`);
  if (missing.length) console.log(`\nMissing sections (${missing.length}):\n  ${missing.join('\n  ')}`);
  if (todos.length) console.log(`\nLines still marked TODO (${todos.length}):\n  ${todos.join('\n  ')}`);
}

module.exports = { combine, clean, ORDER };
