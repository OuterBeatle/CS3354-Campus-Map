# Appendix C: Repository map

Owner: Jay Windisch (Part A).

<!-- Re-check against the repo before the final merge. -->

```
CS3354-Campus-Map/
├── README.md                    how to install, run, and test
├── package.json                 dependencies (pinned) and npm scripts
├── server/                      the Express server
│   ├── index.js                 starts the server (npm start)
│   ├── app.js                   builds the app: page, API routes, errors
│   ├── database.js              Database interface: loads and checks place data
│   ├── search.js                Search engine
│   ├── routing.js               Routing engine
│   ├── routes/                  API endpoints: places, search, route
│   └── data/                    places.json, walkways.json
├── public/                      the web page the browser loads
│   ├── index.html               the single page
│   ├── css/                     styles
│   └── js/                      map, search, directions, details panel, main
├── tests/
│   ├── unit/                    Jest tests for each file
│   └── e2e/                     whole-app tests
├── scripts/
│   └── combine-sections.js      joins report sections (npm run report)
├── docs/
│   ├── p2/diagrams/             P2 diagram images and sources
│   └── p3/                      P3 work split and report sections
├── spikes/s-01/                 architecture spike S-01
├── CS3354_P1_Campus_Map.pdf     P1 report
└── CS3354_F2026_P2_*.docx       P2 report and section drafts
```
