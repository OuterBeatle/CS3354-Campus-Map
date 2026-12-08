# P3 Work Split

Due **Wed 9 Dec, 11:59 PM**. Pick one open part and put your name next to it. Each part is about the same amount of work.

Every part includes some code, the tests for that code, one section of the report, and your few minutes in the demo.

Everyone also writes their own **§8** (what you did) and their own row in **§9** (any AI you used).

---

## The 6 parts

### Part A: Setup, details panel, and putting it together
- Make the starting folders and empty files so everyone else can begin
- Write the README (how to install, run, and test)
- Make the panel that shows a place's details (name, category, description, address, and a "back to results" button), plus its tests
- Write report **§3** (what we built and how it differs from P2), **§1** (summary, written last), and **Appendix C** (folder map)
- Combine everyone's sections into the final document

Name: **Jay Windisch**

### Part B: Campus data
- Make the list of UTD places (name, category, location on the map, description)
- Write the code that loads the list and rejects bad entries
- Finish spike S-01 with real numbers
- Write report **§2** (what we built vs. dropped) and **§0.4** (changes since P2)

Name: **Cyril Canete**

### Part C: Search and filter
- Write the search code (by name or keyword) and the category filter
- Make the search box, the results list, the clear button, and the "no results" message
- Test that searches finish in under 2 seconds
- Write report **§7** (demo plan), make the slides, and submit the PDF

Name: **Kaylee Vo**

### Part D: Walking directions
- Make the campus walkway data (points and paths between buildings)
- Write the code that finds the shortest route
- Make the directions panel and the "no route found" message
- Write report **§6** (limitations and what we'd do next)

Name: **Arsh Heer**

### Part E: The map
- Make the main page and the map (markers, zoom to the selected place, map credit line)
- Make the page work on phone and desktop sizes
- Write report **§5** (traceability table)

Name: **Michael DeZeeuw**

### Part F: Testing
- Write tests that run the whole app from start to finish
- Do the manual checks: load time, phone/desktop size, keyboard-only use, bad searches
- Get the coverage number and the mutation score
- Follow the README on your own computer from scratch and paste the result (**Appendix B**)
- Write report **§4** (testing, the biggest section) using everyone's test notes

Name: ________

---

## Rules

1. Only change your own files. If you need something changed in someone else's file, ask them.
2. Commit often. Your commits are the proof of your work.
3. Write your report section in its own file in `docs/p3/sections/`. The file names are listed in [sections/README.md](sections/README.md).
4. Remember no passwords, API keys, or real personal info anywhere.

---

## Decisions (agreed by the team)

1. **Requirement numbers:** use the P2 numbers everywhere.
2. **Tools to build with:** Node.js + Express (server), Leaflet + OpenStreetMap (map, no key needed), JSON files (data), Jest (tests). No API keys and no build step.
3. **Walking directions (FR-10, FR-11):** build a small version that covers a few main buildings.
4. **Staff editing (FR-12, FR-13):** dropped. Explain why in §2.
5. **Data source:** type in place info from UTD's public campus map. Credit UTD and OpenStreetMap on the page and in the report.
6. **Hosting:** run it on a laptop for the demo. Not online.
7. **Demo date:** Wednesday, December 9 at 1:24 p.m.

---

## Who owns which files

The starting files are in place. Each one starts with an "Owner" comment. `public/js/main.js` lists the functions each browser file must provide, so please keep those names.

| Part | Files |
|---|---|
| A | `package.json`, `README.md`, `server/app.js`, `server/index.js`, `public/js/main.js`, `public/js/details-panel.js`, `public/css/details-panel.css`, `scripts/`, `tests/unit/app.test.js`, `tests/unit/main.test.js`, `tests/unit/details-panel.test.js`, `tests/unit/combine-sections.test.js` |
| B | `server/database.js`, `server/routes/places.js`, `server/data/places.json`, `tests/unit/database.test.js`, `spikes/s-01/` |
| C | `server/search.js`, `server/routes/search.js`, `public/js/search-ui.js`, `tests/unit/search.test.js` |
| D | `server/routing.js`, `server/routes/route.js`, `server/data/walkways.json`, `public/js/directions-ui.js`, `tests/unit/routing.test.js` |
| E | `public/index.html`, `public/css/style.css`, `public/js/map.js` |
| F | `tests/e2e/`, plus any test config F adds (for example, mutation testing) |

Each test file starts with a list of `test.todo` items as a checklist. Turn them into real tests. If you need a new npm package, ask Jay to add it to `package.json`.
