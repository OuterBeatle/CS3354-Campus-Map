// Browser checks for the two quality requirements jsdom cannot measure (Part F).
//   QR-02: the map becomes usable within 5 s in at least 90% of 20 fresh loads.
//   QR-03: at 360 px and 1280 px wide, the map, search and details are usable without sideways scrolling.
// Run: npm run check:browser   (needs Microsoft Edge or Google Chrome; set BROWSER=path to pick one)
// Starts its own server on port 3456, drives a headless browser over the DevTools protocol, prints the
// results as JSON and exits with 1 if either requirement fails. "Usable" means every place marker is
// drawn and the search box can take input; map tiles come from OpenStreetMap, so their time is shown
// separately and depends on the network.

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 3456;
const URL = `http://localhost:${PORT}/`;
const LOADS = 20;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findBrowser() {
  const candidates = [
    process.env.BROWSER,
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
  ];
  const found = candidates.find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('No Edge or Chrome found. Set BROWSER to the browser program.');
  return found;
}

async function waitFor(fn, ms, what) {
  const end = Date.now() + ms;
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* not ready yet */ }
    if (Date.now() > end) throw new Error('Timed out waiting for ' + what);
    await sleep(100);
  }
}

const server = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'campus-check-'));
const browser = spawn(findBrowser(), ['--headless=new', '--remote-debugging-port=9334', '--user-data-dir=' + profile, '--no-first-run', 'about:blank'], { stdio: 'ignore' });

let exitCode = 1;
try {
  await waitFor(() => fetch(URL + 'api/places').then((r) => r.ok), 10000, 'the server');
  const placeCount = (await (await fetch(URL + 'api/places')).json()).length;
  const version = await waitFor(() => fetch('http://127.0.0.1:9334/json/version').then((r) => r.json()), 15000, 'the browser');

  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let nextId = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, (m) => (m.error ? reject(new Error(method + ': ' + m.error.message)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  // A fresh browser context per page: no cache, no cookies, like a first visit.
  async function freshPage(width, height) {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 }, sessionId);
    const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId)).result.value;
    const close = () => send('Target.disposeBrowserContext', { browserContextId });
    return { sessionId, evaluate, close };
  }

  // QR-02
  const loads = [];
  for (let i = 0; i < LOADS; i++) {
    const page = await freshPage(1280, 800);
    const started = Date.now();
    await send('Page.navigate', { url: URL }, page.sessionId);
    const usableMs = await waitFor(async () => {
      const ok = await page.evaluate(`document.querySelectorAll('.leaflet-marker-icon').length === ${placeCount} && !!document.getElementById('search-input')`);
      return ok && Date.now() - started;
    }, 15000, 'the map').catch(() => null);
    const tilesMs = await waitFor(async () => {
      const ok = await page.evaluate("document.querySelectorAll('.leaflet-tile-loaded').length > 0");
      return ok && Date.now() - started;
    }, 15000, 'map tiles').catch(() => null);
    loads.push({ usableMs, tilesMs });
    await page.close();
  }
  const within5s = loads.filter((l) => l.usableMs !== null && l.usableMs <= 5000).length;
  const sorted = loads.map((l) => l.usableMs ?? Infinity).sort((a, b) => a - b);
  const qr02 = {
    loads: LOADS,
    within5s,
    passed: within5s / LOADS >= 0.9,
    usableMs: { fastest: sorted[0], median: sorted[Math.floor(LOADS / 2)], slowest: sorted[LOADS - 1] },
    tilesMs: loads.map((l) => l.tilesMs),
  };

  // QR-03
  const widths = {};
  for (const [width, height] of [[360, 740], [1280, 800]]) {
    const page = await freshPage(width, height);
    await send('Page.navigate', { url: URL }, page.sessionId);
    await waitFor(() => page.evaluate(`document.querySelectorAll('.leaflet-marker-icon').length === ${placeCount}`), 15000, 'the map');
    await page.evaluate("(() => { const i = document.getElementById('search-input'); i.value = 'library'; i.form.requestSubmit(); })()");
    await waitFor(() => page.evaluate("document.querySelectorAll('.search-result').length > 0"), 5000, 'results');
    const results = await page.evaluate("document.querySelectorAll('.search-result').length");
    await page.evaluate("document.querySelector('.search-result').click()");
    const check = await page.evaluate(`(() => {
      const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height), right: Math.round(r.right) }; };
      return {
        pageWidth: document.documentElement.scrollWidth,
        viewportWidth: window.innerWidth,
        map: box('#map'), search: box('#search-input'), details: box('#details'),
        detailsShown: !document.getElementById('details').hidden,
      };
    })()`);
    const fits = (b) => b.width > 0 && b.height > 0 && b.right <= check.viewportWidth;
    widths[width] = { ...check, results, passed: check.pageWidth <= check.viewportWidth && check.detailsShown && results > 0 && fits(check.map) && fits(check.search) && fits(check.details) };
    await page.close();
  }
  const qr03 = { passed: Object.values(widths).every((w) => w.passed), widths };

  console.log(JSON.stringify({ QR02: qr02, QR03: qr03 }, null, 2));
  console.log(`QR-02 ${qr02.passed ? 'PASS' : 'FAIL'}: ${within5s}/${LOADS} loads usable within 5 s (median ${qr02.usableMs.median} ms).`);
  console.log(`QR-03 ${qr03.passed ? 'PASS' : 'FAIL'}: no sideways scrolling and map, search and details on screen at 360 px and 1280 px.`);
  exitCode = qr02.passed && qr03.passed ? 0 : 1;
  ws.close();
} catch (error) {
  console.error(error.message);
} finally {
  browser.kill();
  server.kill();
  await sleep(500);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  process.exit(exitCode);
}
