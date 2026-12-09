# S-01 — Campus Location Data Loading

## Question and risk

Can CampusCompass load the UT Dallas locations I added for Part B? I ran this
check to address R1, the risk that we might start building the map without
usable campus location data.

## Setup

I ran the same `loadPlaces()` function the Express app uses on the 10 records
in `places.json`. I timed how long it took to read the file, parse the JSON,
and validate the records.

[Campus dataset](../../server/data/places.json) · [Loader code](../../server/database.js)

Run this from the repository root.

```powershell
node spikes/s-01/run.js
```

## Sources and attribution

I checked the location names and building codes against the UT Dallas campus
map. I used OpenStreetMap-derived listings on Mapcarta for the coordinates.
Map data © OpenStreetMap contributors and is available under the Open Database
License.

[UT Dallas campus map](https://services.utdallas.edu/download/Parking_Map.pdf) · [OpenStreetMap attribution and license](https://www.openstreetmap.org/copyright)

## Results

```text
S-01 CampusCompass Data Check
Node version: v26.14.0
Locations in the JSON file: 10
Locations loaded successfully: 10
Locations rejected: 0
Time to load and validate: 0.392 ms
```

## What this confirmed

All 10 locations passed validation, so I kept the curated JSON file for the
Express app. The 0.392 ms measurement is from one run on my machine. My
database tests also check that the loader skips invalid records and keeps the
first valid record when IDs are duplicated.

[Database tests](../../tests/unit/database.test.js)