# Appendix C: Repository map

Owner: Jay Windisch (Part A).


```
CS3354-Campus-Map/
├── README.md                    how to install, run, and test
├── package.json                 dependencies (pinned) and npm scripts
├── stryker.config.json          mutation testing settings (npm run test:mutation)
├── server/                      the Express server
│   ├── index.js                 starts the server (npm start)
│   ├── app.js                   builds the app: page, API routes, errors
│   ├── database.js              Database interface: loads and checks place data
│   ├── search.js                Search engine
│   ├── routing.js               Routing engine
│   ├── routes/                  API endpoints: places, search, route
│   └── data/                    places.json (places), walkways.json (footpaths, from OpenStreetMap)
├── public/                      the web page the browser loads
│   ├── index.html               the single page
│   ├── css/                     styles
│   └── js/                      map, search, directions, details panel, main
├── tests/
│   ├── unit/                    Jest tests for each file
│   ├── e2e/                     whole-app tests
│   └── helpers/                 a fake Leaflet for the map tests
├── scripts/
│   ├── build-walkways.mjs       rebuilds walkways.json from OpenStreetMap
│   ├── check-browser.mjs        browser checks for QR-02 and QR-03 (npm run check:browser)
│   └── combine-sections.js      joins report sections (npm run report)
├── docs/
│   ├── p2/diagrams/             P2 diagram images and sources
│   └── p3/                      P3 work split, report sections, video plan (VIDEO_PLAN.md) and final slides (slides/)
├── spikes/s-01/                 architecture spike S-01
├── CampusCompass_Demo/          Arsh's first standalone navigation demo (kept for credit; the app is in server/ and public/)
├── CS3354_P1_Campus_Map.pdf     P1 report
├── CS3354_F2026_P2_*.docx       P2 report and section drafts
└── Software Engineering - P3.pptx  Arsh's original P3 slides (final version in docs/p3/slides/)
```
