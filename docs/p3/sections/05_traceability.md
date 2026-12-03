# 5 End-to-end traceability

Owner: Part E. Budget: 2 to 3 pages.

<!-- Starting file made by Part A. Rows are the P2 requirements and ADRs (commit 8cd4769). The grader checks a sample of rows against the repo, so only write OK when the code and a test really exist. Use file:line for Code and a test ID from §4.3 for Evidence.
Status words: OK · PARTIAL · DRIFTS · ORPHAN · NOT IMPLEMENTED · NO EVIDENCE. Every row that is not OK goes in §5.2.
Lines starting with TODO are notes; delete them before combining. -->

## 5.1 The matrix

| ID | Requirement or decision | Design element | Code | Evidence | Status |
|---|---|---|---|---|---|
| FR-01 | Display the campus map and places | Map renderer | `public/js/map.js` TODO line | TODO | TODO |
| FR-02 | Search by name or keyword | Search engine, UC-01 | `server/search.js` TODO line | TODO | TODO |
| FR-03 | Show matching results | Search engine, UC-01 | `public/js/search-ui.js` TODO line | TODO | TODO |
| FR-04 | Select a place and highlight it on the map | Map renderer, UC-01 | `public/js/map.js` TODO line | TODO | TODO |
| FR-05 | Show details for the selected place | Map renderer (details panel), UC-04 | `public/js/details-panel.js` TODO line | TODO | TODO |
| FR-06 | Filter by category | Search engine, UC-03 | `server/search.js` TODO line | TODO | TODO |
| FR-07 | TODO: wording from §2.1 | | | | TODO |
| FR-08 | TODO: wording from §2.1 | | | | TODO |
| FR-09 | TODO: wording from §2.1 | | | | TODO |
| FR-10 | Walking route between two places | Routing engine, UC-02 | `server/routing.js` TODO line | TODO | TODO: PARTIAL? |
| FR-11 | "No route found" message | Routing engine, UC-02 | `public/js/directions-ui.js` TODO line | TODO | TODO |
| FR-12 | Staff add a place | Not built (dropped, §2.2) | none | none | NOT IMPLEMENTED |
| FR-13 | Reject records missing fields | Database interface | `server/database.js` TODO line | TODO | TODO: check if loading rejects bad entries counts here |
| FR-14 | Attribution for map and data | Map renderer | `public/index.html` / `public/js/map.js` TODO line | TODO | TODO |
| QR-01 | Search within 2 s for 500 records | Search engine, QAS-01 | `server/search.js` | TODO | TODO |
| QR-02 | Map usable within 5 s | Map renderer | | TODO | TODO |
| QR-03 | Usable at 360 px and 1280 px | Map renderer, QAS-02 | `public/css/style.css` | TODO | TODO |
| QR-04 | Keyboard-only search and selection | Map renderer | | TODO | TODO |
| QR-05 | Helpful message for empty/invalid search | Search engine, QAS-03 | | TODO | TODO |
| QR-06 | Data matches approved dataset | Database interface | `server/data/places.json` | TODO | TODO |
| ADR-01 | Single-page web app; search runs on the server | Express server + page | `server/app.js`, `public/js/main.js` | TODO | TODO |
| ADR-02 | Separate map renderer, search engine, routing engine | Component view (P2 §6) | §3.2 | TODO | TODO |
| ADR-03 | Database interface between data and the rest | Database interface | `server/database.js` | TODO | TODO |

## 5.2 Gap analysis

| ID | What the gap is | What it means for the user, and what we would do next |
|---|---|---|
| FR-12 | Staff editing not built | TODO |
| TODO | | |
