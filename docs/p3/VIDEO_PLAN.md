# P3 video plan

Owner: Jay Windisch. Everyone records their own part; Jay stitches the video together.

## What the professor asked for (4 and 9 Dec announcements)

- **Part 1, the team (about 5 to 7 minutes):** the project and the working demo.
- **Part 2, each member (about 2 minutes each):** each person, in their own voice, on their own contribution. These replace the in-class questions.
- Every demo needs **one scenario working end to end**, linked to **a requirement, a design element, the code and a test**, and needs to **name our real limitations**.
- Camera on or off is your choice. Record as many takes as you like.
- **Due Fri 11 Dec, 11:59 PM**, together with the report. The video link goes on **the first page of the P3 PDF**, and anyone at UT Dallas must be able to open it. The repository's **main branch** is what gets graded.
- **Where files go.** Clips go in a OneDrive folder through the upload link Jay posts in Discord. The final joined video goes on **Jay's UT Dallas OneDrive** (the Microsoft 365 account that comes with every UTD login), shared as **"People in The University of Texas at Dallas"**, and that link goes on the cover. A copy is also attached to the `P3` GitHub release as our record.
- The demonstration is 18 of P3's 100 points; the report is 82.

## Running order (about 12 to 13 minutes)

| # | Segment | Who | Length | File name to send |
|---|---|---|---|---|
| 1a | Team: slides 1 to 5, including the live demo on slide 5 | Arsh | about 4 min | `1a_team_arsh.mp4` |
| 1b | Team: slides 6 to 10 | Cyril | about 2½ min | `1b_team_cyril.mp4` |
| 2 | Part B: campus data | Cyril | about 2 min | `2_cyril.mp4` |
| 3 | Part D: routing | Arsh | about 2 min | `3_arsh.mp4` |
| 4 | Part A plus the parts Jay picked up | Jay | about 2 to 2½ min | `4_jay.mp4` |

Slides: `docs/p3/slides/CampusCompass_P3_Video.pptx` (Arsh's deck, updated with the final numbers). Arsh's original is unchanged at the repository root.

## How to record (so the clips look like one video)

1. Get the final build: `git fetch`, `git checkout p3/integration`, `git pull`, `npm install`, `npm start`, then open <http://localhost:3000>. If PR #2 is merged by the time you record, use `main`.
2. Screen at 1920×1080 if you can. Browser zoom 100%, bookmarks bar hidden, other tabs closed, notifications off (Windows: Focus / Do not disturb).
3. Record with whatever you like: Windows Game Bar (Win+Alt+R), OBS, or a Teams or Zoom meeting with only you in it. Camera optional.
4. Use a headset or quiet room. Do a 5-second test and listen back before the real take.
5. Leave a second of silence at the start and end so the cuts are clean.
6. Export as MP4 with the file name above and upload it with the OneDrive upload link Jay posts in Discord. Don't commit video files to the repository.

## Segment 2: Cyril, Part B (about 2 minutes)

No script needed. Cover these, in whatever order works for you:

- **What you built:** the campus dataset (`server/data/places.json`, 10 places), how you chose them, and the fields each record has.
- **Where the data came from:** UTD campus map for names and codes, OpenStreetMap / Mapcarta for positions, and the ODbL credit.
- **The loader and validation:** `loadPlaces` and `validatePlace` in `server/database.js`, and what gets rejected (missing or wrongly typed fields) so a bad record never reaches the map.
- **Show something running:** a record in `places.json`, the validation code, and your 13 tests passing (`npx jest tests/unit/database.test.js`) or the S-01 run (`node spikes/s-01/run.js`: 10 loaded, 0 rejected, 0.392 ms).
- **Link it to the requirements:** FR-01 (places on the map), FR-13 (rejecting bad records, which we kept even though staff editing was dropped), QR-06 (data matches the source), ADR-03 (the database interface). Tests T7 and T8.
- **One thing you got wrong and fixed:** the Science Learning Center pin (from your §8).
- **Where to verify it:** commit `c879581`, PR #1, your review of PR #2, and §0.4 and §2 in the report.
- **One honest limit:** positions were checked by hand, not by a test.

## Segment 3: Arsh, Part D (about 2 minutes)

No script needed. Cover these:

- **What you built:** the route finder, `findShortestPath` (Dijkstra's algorithm), and your standalone navigation prototype (`CampusCompass_Demo/`), which came first and showed the idea working.
- **How it ended up in the app:** your `findShortestPath` runs unchanged inside `server/routing.js`. Jay built the walkway map from OpenStreetMap footpaths around it, so your algorithm now runs over the real sidewalks.
- **Explain Dijkstra briefly:** places and path corners are nodes, path pieces are edges weighted by their length in meters, and it keeps picking the closest unvisited node until it reaches the destination.
- **Show something running:** directions in the app (e.g. ECS South to the Student Services Building with "Directions from here"), the "no route found" case (Canyon Creek Heights North), the `findShortestPath` code, and the routing tests (`npx jest tests/unit/routing.test.js`).
- **Link it to the requirements:** UC-02, FR-10 (walking route, Partly: main campus only), FR-11 ("no route found"). Tests T9 to T12, T24, T25.
- **Limitations (your §6):** main campus only, OpenStreetMap paths can be out of date, routes join buildings at the nearest path rather than a real door, and what you would do next.
- **The slides:** you made the deck.
- **One thing you got wrong and fixed** (from your §8), and **where to verify it:** your commits (`f87da0b` and the earlier uploads) and §6.

## Segment 1: team part (script, about 6½ to 7 minutes)

Arsh records slides 1 to 5 and Cyril records slides 6 to 10 (team decision, 9 Dec). Jay wrote this script as a guide; use your own words. The same text is in the slide speaker notes. Actions are in brackets. Lines marked *(cut if long)* can go if the take runs over 7 minutes.

**[Slide 1: title] (0:20)**
"Hi, we're Team 11 from section 003, and this is CampusCompass, a campus map for UT Dallas. I'm Jay. I'll walk through the project and a working demo, and then each of us will talk about our own part."

**[Slide 2: the problem] (0:30)**
"Picture a new student on their first day. They have a class in a building they've never been to. They might only know its code, like ECSS, and they parked in Parking Structure 4. They need to find the building and know how to walk there. CampusCompass puts search, the map, place details and walking directions on one page."

**[Slide 3: scope] (0:40)**
"Here's what we delivered. You can search by name, building code or keyword, filter by category, see the place highlighted on the map, read its details, and get walking directions to or from it across the main campus. What we didn't build: live GPS tracking, routes outside the main campus, and staff editing of the place data. We dropped staff editing because it needs logins and password storage, and it was a 'could have' requirement."

**[Slide 4: architecture] (0:45)**
"This is the design from P2, and it's how the code is really split. The page talks to one Express server. The search engine finds and ranks places. The database interface loads the place list and rejects bad records before anything else sees them. The routing engine finds the shortest walking path with Dijkstra's algorithm, over a footpath map we built from OpenStreetMap. And the map renderer draws the map, the details panel and the route. Each part only talks to the others through a small interface, so we could build and test them separately."

**[Slide 5: the scenario, then switch to the app] (2:45)**
"Now the scenario: our student finds the library and gets walking directions from Parking Structure 4. This is the app running locally with npm start."
- [Type "library"] "I type 'library'. The search runs on the server, and the best match comes back first."
- [Click Eugene McDermott Library] "I pick it. The map zooms in and circles it, and the details panel opens."
- [Click "Directions to here"] "From the details I press 'Directions to here'. The library is filled in as the destination, and it asks where I'm starting from."
- [Choose Parking Structure 4, press Get directions] "I choose Parking Structure 4. The route follows the real sidewalks, from the green start dot to the red destination dot. It's about 670 meters, around 8 minutes, and the steps say which way to walk and along which path."
- [Press Swap] "Swap reverses it for the walk back."
- [Search "canyon", open Canyon Creek Heights North, press "Directions to here"] "And when we can't give a route, like Canyon Creek Heights, which is outside our walkway map, it says so plainly instead of drawing something wrong."
- *(cut if long)* [Search "%%%"] "Searches that can't match anything get a helpful message, not an error."

**[Slide 6: what you just saw] (0:30)**
"So the input was a search and a starting place. The server ranked the results, the map highlighted the place, and the server worked out the route. That's use cases UC-01 and UC-02, requirements FR-02 to FR-05 and FR-10, and it's checked end to end by tests T20 and T29."

**[Slide 7: testing] (0:40)**
"We have 170 automated tests: unit tests for each part, API tests, and end-to-end tests that drive the whole page. They run 97.6% of the code. Coverage only says the code ran, so we also used mutation testing with Stryker, which changes the code on purpose and checks that a test fails. Our tests caught 77.6% of those changes. One thing the suite can't catch: if a building were placed in the wrong spot, every test would agree with the mistake, because they all read the same data file."

**[Slide 8: traceability] (0:30)**
"Here are three rows from our traceability matrix, from requirement to design to code to test. Finding a place is FR-02: it's in the search engine, in the matchScore function, and tests T1 and T2 check it. The full matrix is in section 5 of the report."

**[Slide 9: limitations] (0:30)**
"Our real limitations: directions only cover the main campus, we have 10 representative places typed in by hand, it runs on a laptop and isn't online, and there's no staff editing. With two more weeks we'd widen the walkway map to the residence halls and load the full building list, with a check on every position."

**[Slide 10: who did what] (0:15)**
"That's who did what. Now each of us will talk about our own part, starting with Cyril."

## Segment 4: Jay, own contribution (script, about 2 to 2½ minutes)

"I'm Jay Windisch. I had Part A: project setup, the README, the Express server, the page wiring and the details panel. Because three parts of the work split had nobody on them, I also picked up search, the map, and testing, and I joined everyone's work into one app.

For Part A, I set the project up so it installs with npm install and runs with npm start, with no keys and no database. I built the details panel: name, category, description and address, a back button that also works with Escape, and the 'Directions to here' and 'Directions from here' buttons. And main.js is the one small file that connects all the parts.

For the parts I picked up: the search engine ranks exact building codes first, then names, then keywords, and checks every query on the server, so bad input gets a message instead of an error. The map shows keyboard-friendly markers, the highlight and the route line. For testing, I wrote end-to-end tests that drive the real page, set up Stryker mutation testing, and wrote a browser check that loads the page 20 times and checks the layout at phone and laptop widths.

I kept my teammates' work in the final app: Cyril's data and loader are used as he wrote them, and routes still come from Arsh's Dijkstra function.

One thing I got wrong: my first walkway map was a dozen hand-placed points, and the route line cut straight through buildings. I wrote a script that builds the map from OpenStreetMap footpaths and joins each building to its nearest paths, and I added a test that fails if a route is more than 1.8 times the straight-line distance.

You can check all of this in pull request 2 and in section 8 of our report."

Show while talking: the details panel, `public/js/main.js`, the test run (`npm test`), and a route on the map.

## Before we upload (about 10 minutes, together)

- [ ] The "video" email went to Dr. Seker by 6 Dec. (If it didn't, email now and explain.)
- [ ] PR #1 and PR #2 merged into **main**, final commit tagged `P3`, hash on the cover.
- [ ] Final video on Jay's UTD OneDrive, shared with people at UT Dallas, link on page 1 of the PDF (cover table). Test the link in a private window signed in as a teammate. Copy attached to the `P3` GitHub release.
- [ ] Every member's §8 and §9 is in; what each person says in their segment matches their §8.
- [ ] Appendix B (clean clone) done by someone other than Jay.
- [ ] Go through the checklist near the end of the professor's clinic slides.
- [ ] Decide whether we're OK with the video being shared with the class (tell Dr. Seker if not).
- [ ] Riven, Kaylee and Michael: if any of them sends a 2-minute segment about real P3 work, add it after Arsh's.
