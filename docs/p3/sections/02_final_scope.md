# 2 Final scope

Owner: Part B. Budget: ½ to 1 page.

<!-- Starting file made by Part A. The requirement list is copied from the final P2 §3 (commit 8cd4769). Fill in the Delivered column from the running build the week of 7 Dec. Lines starting with TODO are notes; delete them before combining. -->

## 2.1 Delivered scope

| Req ID | Requirement, in one line | Delivered? (Yes / Partly / No) |
|---|---|---|
| FR-01 | Display the campus map and approved locations | TODO |
| FR-02 | Search campus locations by name or keyword | TODO |
| FR-03 | Display matching search results | TODO |
| FR-04 | Select a location and highlight it on the map | TODO |
| FR-05 | Display available details for a selected location | TODO |
| FR-06 | Filter locations by category | TODO |
| FR-07 | TODO: final wording (P2 says "verify") | TODO |
| FR-08 | TODO: final wording (P2 says "verify") | TODO |
| FR-09 | TODO: final wording (P2 says "verify") | TODO |
| FR-10 | Show a walking route between two valid places (conditional) | TODO: Partly (few buildings) |
| FR-11 | Show a clear "no route found" message (conditional) | TODO |
| FR-14 | Show attribution for the map and place data (UTD, OpenStreetMap) | TODO |
| QR-01 | 95% of 50 searches over up to 500 records return within 2 seconds | TODO |
| QR-02 | Map usable within 5 seconds in 90% of 20 fresh loads | TODO |
| QR-03 | Map, search and details usable at 360 px and 1280 px without sideways scrolling | TODO |
| QR-04 | Search and selection work with the keyboard only | TODO |
| QR-05 | 20 empty or invalid searches give helpful feedback and no unhandled error | TODO |
| QR-06 | 100% of place names, categories and positions match the approved dataset | TODO |

## 2.2 Dropped or deferred, and why

| Req ID | What we dropped or deferred | Why, and what we did instead |
|---|---|---|
| FR-12, FR-13, UC-05 | Staff editing of place records | TODO (Part B): team decision 4. Explain why (no approved editing process, no logins in scope), and that places are edited in `server/data/places.json` instead. |
| FR-10, FR-11 (part) | Walking directions for the whole campus | TODO (Part B / D): routes only between the buildings in `server/data/walkways.json`. List them. |
| TODO | Anything else not built by 9 Dec | |
