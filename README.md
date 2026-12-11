# CampusCompass (CS3354 Team 11)

CampusCompass is a web app for finding places on the UTD campus. You can search by name or keyword and filter by category, such as academic buildings, dining, parking, and libraries. From any place you can get walking directions to or from another place, drawn on the map along real footpaths across the main campus. Staff editing of location data was dropped (see report §2).

## Team

Riven Amdal, Cyril Canete, Michael Dezeeuw, Arsh Heer, Kaylee Vo, Jay Windisch

## Requirements

- [Node.js](https://nodejs.org/) 20 or newer (tested on 24.18.0), which comes with npm (tested on 11.16.0)
- Git
- A web browser (Chrome, Edge, Firefox, or Safari)
- An internet connection while the app runs, for the OpenStreetMap map tiles

No database, API keys, or build step are needed. npm installs the exact versions listed in `package.json`:

| Package | Version | Used for |
|---|---|---|
| express | 5.3.0 | web server |
| leaflet | 1.9.4 | the map (served from `node_modules`, not a CDN) |
| jest | 30.5.2 | tests |
| jest-environment-jsdom | 30.5.2 | tests for the browser code |
| supertest | 7.3.2 | tests for the server |
| @stryker-mutator/core | 10.1.1 | mutation testing |
| @stryker-mutator/jest-runner | 10.1.1 | runs Jest inside Stryker |

## Install

```
git clone https://github.com/OuterBeatle/CS3354-Campus-Map.git
cd CS3354-Campus-Map
npm install
```

## Run

```
npm start
```

Then open <http://localhost:3000> in a browser. Press Ctrl+C in the terminal to stop.

To use a different port: `PORT=8080 npm start` (macOS/Linux/Git Bash) or `$env:PORT=8080; npm start` (PowerShell).

## Run the tests

```
npm test
```

For the coverage number:

```
npm run test:coverage
```

The summary table prints in the terminal, and the full report is in `coverage/lcov-report/index.html`.

Other checks:

| Command | What it does |
|---|---|
| `npm run test:mutation` | Stryker mutation testing (about 30 minutes); report in `reports/mutation/` |
| `npm run check:browser` | Opens the app in headless Edge or Chrome 20 times and checks load time (QR-02) and the 360 px and 1280 px layouts (QR-03). Needs Edge or Chrome installed |

## Rebuild the walkway map

`server/data/walkways.json` is made from OpenStreetMap footpaths. To rebuild it, for example after adding a place to `server/data/places.json`:

```
node scripts/build-walkways.mjs
```

This downloads the paths for the main campus from the OpenStreetMap Overpass API and joins every place to its nearest paths. Restart the server afterwards.

## Rebuild the colored campus areas

`public/data/campus-areas.json` holds the outlines of UTD's buildings, parking lots, green space and water, and the campus boundary, all from OpenStreetMap. The map colors them and stops at the campus edge. To rebuild it:

```
node scripts/build-campus-areas.mjs
```

## Settings not stored in the repo

None. This project must never store passwords, API keys, or real personal information.

## Who owns which files

Only change your own files (see the [work split](docs/p3/P3_WORK_SPLIT.md#who-owns-which-files)).

## Data sources and credit

- Place names, categories, and descriptions were typed in from UTD's public campus map (<https://www.utdallas.edu/maps/>).
- Map tiles, map data and the walkway map © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL), shown with [Leaflet](https://leafletjs.com/).

## Folder map

See [docs/p3/sections/appendix_c_repo_map.md](docs/p3/sections/appendix_c_repo_map.md).

## Project documents

- P1: `CS3354_P1_Campus_Map.pdf`
- P2: `CS3354_F2026_P2_Template.docx` (final P2 baseline)
- P3 work split: [docs/p3/P3_WORK_SPLIT.md](docs/p3/P3_WORK_SPLIT.md)
- P3 report sections: [docs/p3/sections/](docs/p3/sections/). `npm run report` joins them into `docs/p3/build/P3_Report.md`.
