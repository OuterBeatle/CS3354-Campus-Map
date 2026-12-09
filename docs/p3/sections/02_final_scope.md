# 2 Final scope

Owner: Part B (Cyril Canete). Drafted by Jay Windisch from the running build on 9 Dec 2026 for Cyril to check and edit. Budget: ½ to 1 page.

<!-- DRAFT for Cyril: every row below was checked against branch p3/integration on 9 Dec. Change anything you disagree with. Note: §0.4 proposes a different FR-07 to FR-09 mapping from the one used here and in §3 and §5; please pick one and make §0.4 match. -->

## 2.1 Delivered scope

| Req ID | Requirement, in one line | Delivered? (Yes / Partly / No) |
|---|---|---|
| FR-01 | Display the campus map and approved locations | Yes. OpenStreetMap tiles with a marker for each of the 10 places |
| FR-02 | Search campus locations by name or keyword | Yes. Name, building code and keywords |
| FR-03 | Display matching search results | Yes. Best match first |
| FR-04 | Select a location and highlight it on the map | Yes. The map zooms to the place and circles it |
| FR-05 | Display available details for a selected location | Yes. Details panel with name, category, description and address when we have one |
| FR-06 | Filter locations by category | Yes. Six categories, with a message when a category is empty |
| FR-07 | Clear the search | Yes |
| FR-08 | Say so when a search has no results | Yes |
| FR-09 | Go back from the details to the results | Yes. Button and Escape key |
| FR-10 | Show a walking route between two valid places (conditional) | Partly. Real footpaths across the main campus; Canyon Creek Heights is outside the walkway map |
| FR-11 | Show a clear "no route found" message (conditional) | Yes |
| FR-14 | Show attribution for the map and place data (UTD, OpenStreetMap) | Yes |
| QR-01 | 95% of 50 searches over up to 500 records return within 2 seconds | Yes (T19) |
| QR-02 | Map usable within 5 seconds in 90% of 20 fresh loads | Yes. 20 of 20 loads (T32) |
| QR-03 | Map, search and details usable at 360 px and 1280 px without sideways scrolling | Yes (T33) |
| QR-04 | Search and selection work with the keyboard only | Yes |
| QR-05 | 20 empty or invalid searches give helpful feedback and no unhandled error | Yes |
| QR-06 | 100% of place names, categories and positions match the approved dataset | Partly. Names and categories are checked by tests; positions were checked by hand, not by a test |

## 2.2 Dropped or deferred, and why

| Req ID | What we dropped or deferred | Why, and what we did instead |
|---|---|---|
| FR-12, FR-13, UC-05 | Staff editing of place records | Team decision 4. There is no approved process for who may edit campus data, and logins were out of scope. Places are edited in `server/data/places.json` instead, and the loader rejects any record missing a required field when the server starts. |
| FR-10, FR-11 (part) | Walking directions for the whole campus | Routes use OpenStreetMap footpaths inside Loop Road (`scripts/build-walkways.mjs`). Nine of the ten places can be routed to each other. Canyon Creek Heights North is outside that area, so it gets the "not available" and "no route found" messages (FR-11). |
| Data | A full building list | We shipped 10 representative places (two academic buildings plus SLC, the library, dining, two facilities, two parking structures, one residence hall) instead of every building, so each record could be checked by hand. |
