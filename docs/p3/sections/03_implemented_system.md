# 3 The implemented system

Owner: Jay Windisch (Part A). Budget: 3 to 4 pages.

<!-- Lines starting with TODO are notes to fill in later. Delete them before combining. Re-check the State column the week of 7 Dec. -->

## 3.1 Build and run from a clean clone

| Step | Instructions |
|---|---|
| Prerequisites and versions | Node.js 20 or newer (tested on 24.18.0) with npm (tested on 11.16.0), Git, a current web browser, and internet access for the OpenStreetMap tiles. npm installs the pinned packages: express 5.3.0, leaflet 1.9.4, and for tests jest 30.5.2, jest-environment-jsdom 30.5.2, supertest 7.3.2. |
| Clone | `git clone https://github.com/OuterBeatle/CS3354-Campus-Map.git` then `cd CS3354-Campus-Map` |
| Build (one command, if possible) | `npm install`. There is no compile or bundle step: the server is plain Node.js and the browser loads plain JavaScript files. |
| Run | `npm start`, then open <http://localhost:3000>. Set `PORT` to use another port. |
| Run the tests | `npm test` runs every test. `npm run test:coverage` also prints the coverage table and writes `coverage/lcov-report/index.html`. |
| Configuration not in the repository | None. No passwords, API keys, or personal data are needed or stored. |
| Verified by (name, machine, date) | Cyril Canete, Windows 10 PC (build 19045.7846), December 9, 2026. Clean clone of `main` at `e984ecc`. See Appendix B for the initial timeout and the rerun with all 170 tests passing. |

## 3.2 Component inventory

These rows are the four components from P2 §6.3. The app is one Express server (`server/`) that serves the web page (`public/`) and a small JSON API. As in ADR-01, search runs on the server and the page asks for results over HTTP.

| Component (from P2 §6.3) | What it does | Where the code is | State |
|---|---|---|---|
| Map renderer | Shows the map and markers and handles what the user clicks and types (Part E). It also includes the place details panel (Part A) and the code that connects the page parts together (Part A). | Map: `public/index.html`, `public/js/map.js`, `public/css/style.css`. Details panel: `public/js/details-panel.js`, `public/css/details-panel.css`. Page wiring: `public/js/main.js`. Server: `server/app.js`, `server/index.js`. | Complete |
| Search engine | Finds places by name or keyword and filters them by category (Part C). Search API: `GET /api/search?q=&category=`. | `server/search.js`, `server/routes/search.js`, `public/js/search-ui.js` | Complete |
| Routing engine | Finds the shortest walking route between buildings on the main campus, along real footpaths and sidewalks (Part D). Route API: `GET /api/route?from=&to=`. | `server/routing.js`, `server/routes/route.js`, `server/data/walkways.json`, `scripts/build-walkways.mjs`, `public/js/directions-ui.js` | Partial. Main campus only, as agreed (FR-10, FR-11); Canyon Creek Heights is outside the walkway map |
| Database interface | Loads the campus place list, rejects bad entries, and gives the list to the other components (Part B). DB Query is a function call (`loadPlaces`) plus `GET /api/places`. | `server/database.js`, `server/routes/places.js`, `server/data/places.json` | Complete |

State is one of: Complete · Partial · Not built · Replaced (the design said one thing and the code does another, explained in §3.3).

### The details panel (Part A)

When the user picks a place from the search results or clicks its marker, `main.js` zooms the map to it, hides the results list, and opens the details panel. The panel shows:

- the place's **name** as a heading,
- its **category**, **address**, and **description**, but only the ones the record has (FR-05 asks for "available" details). Blank fields are left out. If a place has no address and no description, the panel says "No other details are available for this place.",
- a **"Back to results"** button that closes the panel and brings the results list back;
- a **"Directions to here"** button that fills in the destination in the walking directions panel and asks for a starting place (UC-02 steps 1 and 2).

Requirements it covers: FR-05 (show the available details for the selected place), FR-09 (go back from the details to the results), UC-04, UC-02 steps 1 and 2, QR-03 (long text wraps, so there is no sideways scrolling at 360 px), and QR-04 (opening the panel moves keyboard focus to the place name, the back button is a real button, and Escape also goes back). The panel writes data with `textContent` only, so text in the data file can never run as code.

Tests: `tests/unit/details-panel.test.js` (24 tests) and `tests/unit/main.test.js` (8 tests, connecting the parts with fakes). Both run in Jest with jsdom, a simulated browser.

### How the parts connect

Every browser file provides one object with a `create()` function, and `public/js/main.js` calls them in a fixed way, listed at the top of that file. Because of this, each person could build and test their part alone, and the page still loads while other parts are only stubs. The server is split the same way: `server/app.js` creates the app with the data passed in, so tests can run the real server against small test data without starting a network port.

## 3.3 Deviations from the approved design

| What the design said | What the code does | Why, and who decided |
|---|---|---|
| P2 §6.4: components run on a cloud host and data sits in a separate database instance | Everything runs on one laptop: one Node.js process serves the page, the API, and the data. | Team decision before coding started. For a one-time class demo, a laptop needs no hosting account, cost, or deployment work, and avoids risk from a hosting outage. The components stay separate in the code, so moving to a cloud host later would not need a redesign. |
| P2 §6.3 Database interface "retrieves data from external data source" | It reads a JSON file in the repository (`server/data/places.json`) that the team typed in from UTD's public campus map. UTD and OpenStreetMap are credited on the page (FR-14). | Team decision. A fixed file means we don't depend on a live UTD service we would need permission to call, and it makes QR-06 (data matches the approved list) easy to check. ADR-03 still holds: only `server/database.js` reads the file, so a real database could replace it without changing other components. |
| P2 §6.3 Routing engine provides a Route API (FR-10, FR-11 conditional) | Built as a small version: a walkway map of the main campus made from OpenStreetMap footpaths by `scripts/build-walkways.mjs`, with a shortest-route search, steps grouped by path and turn, and a "no route found" message. Places outside the main campus (Canyon Creek Heights) get the "no route found" message. | Team decision: show the feature working in the demo while keeping the data work small. Routes to buildings outside the walkway map are listed in §6. Covered: every place in `places.json` except Canyon Creek Heights North (nine of ten). |
| FR-12, FR-13 staff editing: no component assigned in P2 | Not built. No login and no editing screens. | Team decision: it needs logins and password storage, which add security risk and a lot of work for a COULD feature. Explained in §2.2. |
| P2 did not name a framework or language | Node.js with Express on the server, Leaflet with OpenStreetMap tiles for the map, JSON data files, and Jest for tests. | Team decision. No API keys and no build step, so the app runs right after `npm install`. |
| P1 and P2 number FR-02 to FR-09 differently | This report and the code comments use the P2 numbers everywhere. | Team decision. |
