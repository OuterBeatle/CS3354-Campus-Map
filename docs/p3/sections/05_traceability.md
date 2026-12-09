# 5 End-to-end traceability

Owner: Part E (Michael Kidane, absent). Drafted by Jay Windisch so the section exists. Budget: 2 to 3 pages.

<!-- Rows are the P2 requirements and ADRs (commit 8cd4769). Line numbers are from branch p3/integration on 9 Dec 2026; re-check them after the final merge. Test IDs are from §4.3. -->

## 5.1 The matrix

| ID | Requirement or decision | Design element | Code | Evidence | Status |
|---|---|---|---|---|---|
| FR-01 | Display the campus map and places | Map renderer | `public/js/map.js:34` (create), `:48` (showPlaces) | T17, T23 | OK |
| FR-02 | Search by name or keyword | Search engine, UC-01 | `server/search.js:51` (matchScore) | T1, T2, T20 | OK |
| FR-03 | Show matching results | Search engine, UC-01 | `server/search.js:74`, `public/js/search-ui.js:96` (renderResults) | T3, T5, T15, T21 | OK |
| FR-04 | Select a place and highlight it on the map | Map renderer, UC-01 | `public/js/map.js:66` (focusPlace), `public/js/main.js:57` | T17, T20, T21 | OK |
| FR-05 | Show details for the selected place | Map renderer (details panel), UC-04 | `public/js/details-panel.js:109` (show) | T16, T20 | OK |
| FR-06 | Filter by category | Search engine, UC-03 | `server/search.js:77`, `public/js/search-ui.js:177`; empty category message (UC-03 A1) `public/js/search-ui.js:114` | T5, T22 | OK |
| FR-07 | Clear the search | Search engine (search box), UC-01 | `public/js/search-ui.js:178` | T14, E2E "FR-07" | OK |
| FR-08 | Say so when a search has no results | Search engine (search box), UC-01 alternate flow | `public/js/search-ui.js:114` | T13, T27, T31 | OK |
| FR-09 | Go back from the details to the results | Details panel, UC-04 | `public/js/details-panel.js:67`, `:125` (Escape), `public/js/main.js:61` | T16, T26 | OK |
| FR-10 | Walking route between two places | Routing engine, UC-02 | `server/routing.js:85` (findShortestPath), `:176` (shortestRoute), `public/js/map.js:83` (drawRoute); UC-02 starts or ends at the selected place: `public/js/details-panel.js:90`, `public/js/directions-ui.js:106` (setDestination), `:110` (setStart), `public/js/main.js:63` | T9, T11, T12, T18, T24, T28, T29 | PARTIAL |
| FR-11 | "No route found" message | Routing engine, UC-02 | `server/routes/route.js:10`, `public/js/directions-ui.js:79`; "not available" (UC-02 A1) `server/routes/route.js:19` | T10, T12, T25, T30 | OK |
| FR-12 | Staff add a place | Not built (dropped, §2.2) | none | none | NOT IMPLEMENTED |
| FR-13 | Reject records missing fields (P2: only if staff editing is built) | Database interface | `server/database.js:62` (validatePlace), `:27` (loadPlaces) | T7, T8 | DRIFTS |
| FR-14 | Attribution for map and data | Map renderer | `public/js/map.js:23`, `public/index.html:34` | T17, T23 | OK |
| QR-01 | Search within 2 s for 500 records | Search engine, QAS-01 | `server/search.js:74` | T19 | OK |
| QR-02 | Map usable within 5 s in 90% of 20 fresh loads | Map renderer | `public/js/map.js`, Leaflet served locally from `node_modules` | T32: 20 of 20 loads within 5 s, median 160 ms | OK |
| QR-03 | Usable at 360 px and 1280 px | Map renderer, QAS-02 | `public/css/style.css:62` | T33: no sideways scrolling; map, search and details on screen at both widths | OK |
| QR-04 | Keyboard-only search and selection | Map renderer | `public/css/style.css:18` (focus outline), `public/js/map.js:54` (keyboard markers), `public/js/details-panel.js:116` | T16, T26 | OK |
| QR-05 | Helpful message for empty/invalid search | Search engine, QAS-03 | `server/search.js:30` (validateQuery), `server/routes/search.js:13` | T4, T6, T13, T27 | OK |
| QR-06 | Data matches approved dataset | Database interface | `server/data/places.json`, `server/database.js:62` | T7, T8 (format only) | PARTIAL |
| ADR-01 | Single-page web app; search runs on the server | Express server + page | `server/app.js`, `server/routes/search.js:13`, `public/js/main.js:46` | T5, T20 | OK |
| ADR-02 | Separate map renderer, search engine, routing engine | Component view (P2 §6) | `public/js/map.js`, `server/search.js`, `server/routing.js`, joined only in `public/js/main.js` | T17, T1 to T6, T9 to T12 each test one part alone | OK |
| ADR-03 | Database interface between data and the rest | Database interface | `server/database.js:27`; search and routing get data as arguments, never read files | T7, T8 | OK |

## 5.2 Gap analysis

| ID | What the gap is | What it means for the user, and what we would do next |
|---|---|---|
| FR-10 | Routes cover the main campus only (OpenStreetMap footpaths inside Loop Road) | Trips between main-campus places follow real paths; Canyon Creek Heights gets the FR-11 message. Next: widen the box in `scripts/build-walkways.mjs` to cover the residence halls |
| FR-12 | Staff editing not built | Adding a building means editing `places.json` and restarting. Next: a password-protected form that writes through the database interface |
| FR-13 | P2 ties FR-13 to staff editing, which we dropped. We kept the rule where data enters the system instead: `loadPlaces` drops any record missing a required field | No bad record reaches the map. If staff editing is added later, the same `validatePlace` check would guard the form |
| QR-01, QR-02 | Timed on one laptop with a local server, not on the "agreed devices and browsers" P2 mentions | Numbers are far under the limits, but a slow phone on campus Wi-Fi was not tried. Next: run `npm run check:browser` on each team member's computer |
| QR-06 | Tests check that records are well formed, not that positions are right | A building could sit in the wrong spot (§4.6). Next: compare each position with UTD's published map once, and record who checked |
