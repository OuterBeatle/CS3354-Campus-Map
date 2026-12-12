# 4 Testing and quality evidence

Owner: Part F (Riven Tran, absent). Drafted by Jay Windisch so the section exists. Budget: 4 to 5 pages.

<!-- Rules from the template: every oracle names its source; §4.2 keeps NONE rows; §4.6 names one specific kind of bug we would miss. -->

## 4.1 What we chose to test, and why

| What could go wrong | How bad would it be | What we did about it |
|---|---|---|
| Search returns the wrong place, or misses the right one (FR-02, FR-03) | High: UC-01 is the main use case | Unit tests on the scoring in `server/search.js` (T1 to T3), API tests on the real data (T5), and an end-to-end run of UC-01 (T20, T21) |
| An empty or odd search crashes the page instead of showing a message (QR-05) | High: QR-05 is a MUST | Table-driven tests of `validateQuery` (T4), the API's 400 answer (T6), the page's message (T13), and 20 bad searches end to end (T27) |
| A bad record in `places.json` puts a place in the wrong spot (QR-06) | Medium | `loadPlaces` and `validatePlace` tests reject records with missing or wrongly typed fields (T7, T8) |
| The route finder picks a longer path, or crashes when there is none (FR-10, FR-11) | Medium: UC-02 is a second use case | A four-node square graph where the shortest answer is known by hand (T9, T10), the real walkway file (T11), the API (T12), and UC-02 end to end (T24, T25) |
| Keyboard users get stuck (QR-04) | Medium | Focus tests on the details panel and the result list (T16, T26) |

## 4.2 Partitions and boundaries

| Input | Classes the specification distinguishes | Boundary values | Test ID, or NONE |
|---|---|---|---|
| Search text (FR-02, QR-05) | empty · only spaces · only symbols · matches one place · matches many · matches none · mixed case · exact building code | 0 chars · 1 char · 100 chars (allowed) · 101 chars (rejected) | T1, T2, T3, T4, T27. 100 chars exactly: T4. Non-English letters (é, ñ): NONE |
| Category filter (FR-06) | none chosen · valid category · unknown category · category with blank text · category with no places | first and last name in the list | T4, T5, T22, T31. First and last category specifically: NONE |
| Place record (QR-06) | valid · missing name · missing id · missing position · position given as text · unknown category · duplicate id | lat/lng exactly 0 | T7, T8. Position off campus (valid number, wrong place): NONE |
| Route request (FR-10, FR-11) | two connected buildings · same building twice · building with no path · unknown building · missing id · destination off the walkway network | route of 0 m · a single edge | T9 to T12, T24, T25, T28 to T30. Two equal-length shortest paths: NONE |
| Screen width (QR-03) | phone · desktop | 360 px · 1280 px | T33. Widths between the two (for example 700 px, where the layout switches): NONE |
| Map load time (QR-02) | normal network · slow network | 5 s | T32 (normal network). Slow network: NONE |

## 4.3 Test inventory and oracle sources

All tests are in `tests/`. "Unit" tests run one module; "API" tests send real HTTP requests to the Express app with supertest; "E2E" tests load `public/index.html` in jsdom, run every browser script through `public/js/main.js` against the real server and data, and replace only Leaflet with a fake (`tests/helpers/fake-leaflet.js`).

| ID | What it exercises | Oracle: the expected result | Source of that oracle | Result |
|---|---|---|---|---|
| T1 | `search()` by part of a name, any case (unit) | "library" finds Eugene McDermott Library | FR-02; UC-01 step 2 | Pass |
| T2 | `search()` by keyword (unit) | a keyword-only match is returned | FR-02 | Pass |
| T3 | ranking (unit) | an exact building code (ECSS) is first; name prefix beats name contains | FR-03; UC-01 step 3 | Pass |
| T4 | `validateQuery`, a table of bad inputs (unit) | each gives `ok: false` and a message; good input is trimmed | QR-05; QAS-03 | Pass |
| T5 | `GET /api/search` (API) | 200 and a JSON list; category alone lists that category; no match is 200 with `[]` | ADR-01; FR-03; FR-06 | Pass |
| T6 | `GET /api/search` with bad input (API) | 400 with an `error` message | QR-05 | Pass |
| T7 | `loadPlaces` (unit) | bad records are dropped, the real file has none | QR-06; FR-13 | Pass |
| T8 | `validatePlace` (unit) | missing or wrongly typed fields are rejected | QR-06; FR-13 | Pass |
| T9 | `findShortestPath` on a square graph (unit) | takes the diagonal, not the two sides | FR-10; Dijkstra's algorithm (worked by hand) | Pass |
| T10 | no path, unknown id, same place (unit) | `null`, `null`, a one-point route | FR-11; UC-02 alternate flow | Pass |
| T11 | the real `walkways.json` (unit) | the main buildings connect, every node has a position, routes follow the paths and are less than 1.8 times the straight-line distance | FR-10 | Pass |
| T12 | `GET /api/route` (API) | 200 with steps · 404 "no route" · 400 bad input | FR-10; FR-11 | Pass |
| T13 | search box messages (unit, jsdom) | server message shown; "no results" message; empty Enter shows a message without calling the server | QR-05; FR-08 | Pass |
| T14 | Clear button (unit, jsdom) | box, list and category emptied; focus back in the box | FR-07 | Pass |
| T15 | late answers (unit, jsdom) | an older reply that arrives after a newer one is ignored | FR-03 | Pass |
| T16 | details panel (unit, jsdom) | name, category, address, description shown as text; focus moves to the name; Escape and "Back to results" call back | FR-05; FR-09; QR-04 | Pass |
| T17 | map module with fake Leaflet (unit) | one marker per place; zoom 18 on select; OSM credit line set | FR-01; FR-04; FR-14 | Pass |
| T18 | route line (unit) | line drawn and fitted; removed on clear | FR-10 | Pass |
| T19 | 500 generated records (unit) | each of 50 searches under 2 s | QR-01; QAS-01 | Pass |
| T20 | E2E UC-01 | "library" gives one result; picking it zooms to it and opens its details | UC-01 steps 1 to 5; FR-04; FR-05 | Pass |
| T21 | E2E UC-01 by code and by marker | "ECSS" puts ECS South first; clicking a marker opens that place | FR-03; FR-04 | Pass |
| T22 | E2E UC-03 | parking filter returns exactly the parking places in the data | UC-03; FR-06 | Pass |
| T23 | E2E page load | every place becomes a marker; OSM credit in the footer | FR-01; FR-14 | Pass |
| T24 | E2E UC-02 | ECSS to the library gives "About N m, M minutes" and a line on the map | UC-02; FR-10 | Pass |
| T25 | E2E UC-02 alternate flow | a building off the network gives "No walking route found" and removes the old line | UC-02 alternate flow; FR-11 | Pass |
| T26 | E2E UC-04 | Back hides the details, shows the results and focuses the result picked | UC-04; FR-09; QR-04 | Pass |
| T27 | E2E 20 invalid searches | every one shows a message, marked as an error, with no results | QR-05; QAS-03 | Pass |
| T28 | "Directions to here" (unit, jsdom) | button calls back with the shown place; panel fills in "To", asks for a start and focuses "From" | UC-02 steps 1 and 2 | Pass |
| T29 | E2E UC-02 from a selected place | pick the library, "Directions to here", choose Parking Structure 4: route summary and line on the map | UC-02 steps 0 to 4 | Pass |
| T30 | destination off the network (API + E2E) | `/api/route/destinations` leaves out CH7; asking for directions to CH7 says they are not available | UC-02 alternate flow A1 | Pass |
| T31 | empty category (unit, jsdom) | a category with no places suggests choosing another category | UC-03 alternate flow A1; FR-08 | Pass |
| T32 | 20 fresh page loads in headless Edge (`npm run check:browser`) | at least 18 of 20 have every marker drawn and the search box ready within 5 s | QR-02 | Pass: 20 of 20, median 160 ms, slowest 248 ms |
| T33 | page at 360 px and 1280 px in headless Edge (`npm run check:browser`) | page no wider than the window; map, search box and details have size and fit on screen after a search and a pick | QR-03; QAS-02 | Pass |

## 4.4 Results

| | |
|---|---|
| Tests written / passing / failing | 177 / 177 / 0 in 11 Jest files (`npm test` on `main`, 11 Dec 2026), plus the two browser checks T32 and T33 |
| How the suite is run | `npm test` (all tests); `npm run test:coverage` (with coverage); `npm run test:mutation` (Stryker mutation testing, about 30 minutes); `npm run check:browser` (T32 and T33; needs Edge or Chrome) |
| Any test that is flaky, and why | T27 (20 invalid searches in a row) once went past Jest's 5-second default limit on a first run on a fresh clone, on Windows (Appendix B); the rerun passed. Nothing was wrong with the code: the 20 searches run one after another against a server that had only just started. We gave the test a 15-second limit. T19 measures time, so a very slow computer could fail it; its limit is the 2 s in QR-01, far above the few milliseconds it takes |
| Defects these tests actually found | No test caught a bug in code that was already committed; the tests were written alongside the code and failed first while it was being built. Two real defects were found by running the app and now have tests or checks: (1) a second copy of the server printed "running" and quit when port 3000 was busy, leaving an old server answering (fixed in `cf6127d`); (2) the route line cut across buildings because the hand-drawn walkway map was too coarse, fixed by building it from OpenStreetMap footpaths, with T11 now checking that a real route is no more than 1.8 times the straight-line distance |

## 4.5 Two numbers, not one

| Measure | Value | What it does and does not tell a reader |
|---|---|---|
| Statement coverage | 97.7% (758 of 776) | Almost every line runs during the tests. It does not say whether the tests check what those lines did |
| Branch coverage | 91.4% (424 of 464) | Most if/else paths run. The gaps are mostly "no fetch available" and "no Leaflet" fallbacks |
| Mutation score (Stryker) | 77.6% (1,244 of 1,604 mutants killed or timed out, 360 survived; 16 more could not run) | When the code is changed on purpose, the tests notice about three times in four. Most survivors change message wording or CSS class names that no test reads exactly |
| Our one-sentence reading of the pair | | The tests run nearly all the code, but about a quarter of small changes still pass, so the suite is strong on behaviour and weaker on exact text and styling |

## 4.6 What this suite cannot catch

A building put in the wrong place on the map. The positions in `server/data/places.json` were typed by hand from UTD's public campus map, and `server/data/walkways.json` comes from OpenStreetMap, and every test reads the same files. If ECSS were placed 200 m too far north, the search, the details panel and the route finder would all agree with the mistake and every test would still pass. Only a person comparing the map with the real campus would notice. The same goes for the footpaths, which are only as good as the OpenStreetMap data. The suite also cannot see slow or missing OpenStreetMap tiles, because Leaflet is faked in the tests.

## 4.7 Known defects and limitations

| ID | What is wrong | Effect on the user | Why it is still here |
|---|---|---|---|
| D1 | Walking routes only cover 9 main places; other buildings (for example CH7) have no path | The user gets "No walking route found" for those buildings | The walkway map was built for the main campus, inside Loop Road; outside it the app shows the FR-11 message instead of drawing a wrong line |
| D2 | Walkway junctions were placed by hand (fixed) | The line on the map cut across grass and buildings. Fixed by building `walkways.json` from OpenStreetMap footpaths; the line now only crosses a building between its marker and the nearest path | Same as D1; the directions panel says the route is approximate |
| D3 | Staff cannot add a place (FR-12) | New buildings need someone to edit `places.json` | Dropped from scope (§2.2) |
| D4 | The browser checks (T32, T33) are not part of `npm test` | Someone has to run them on purpose | They need Edge or Chrome installed, which a clean clone may not have |
