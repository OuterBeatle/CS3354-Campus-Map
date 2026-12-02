# CampusCompass (CS3354 Team 11)

CampusCompass is a web app for finding places on the UTD campus. You can search by name or keyword and filter by category, such as academic buildings, dining, parking, and libraries. Walking directions cover a few main buildings. Staff editing of location data was dropped (see report §2).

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

## Settings not stored in the repo

None. This project must never store passwords, API keys, or real personal information.

## Who owns which files

Only change your own files (see the [work split](docs/p3/P3_WORK_SPLIT.md#who-owns-which-files)).

## Data sources and credit

- Place names, categories, and descriptions were typed in from UTD's public campus map (<https://www.utdallas.edu/maps/>).
- Map tiles and map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, shown with [Leaflet](https://leafletjs.com/).

## Folder map

See [docs/p3/sections/appendix_c_repo_map.md](docs/p3/sections/appendix_c_repo_map.md).

## Project documents

- P1: `CS3354_P1_Campus_Map.pdf`
- P2: `CS3354_F2026_P2_Template.docx` (final P2 baseline)
- P3 work split: [docs/p3/P3_WORK_SPLIT.md](docs/p3/P3_WORK_SPLIT.md)
- P3 report sections: [docs/p3/sections/](docs/p3/sections/). `npm run report` joins them into `docs/p3/build/P3_Report.md`.
