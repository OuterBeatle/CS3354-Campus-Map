# 1 Executive summary

Owner: Jay Windisch (Part A). Budget: one page, no more.

## What we built, in two sentences

CampusCompass is a web app that runs on a laptop and helps students and visitors find places on the UTD campus: they can search by name or keyword, filter by category, see the place on an OpenStreetMap map, read its details, and get walking directions to or from it. It is built with Node.js, Express and Leaflet, with a JSON list of places typed in from UTD's public campus map and a walkway map of the main campus built from OpenStreetMap footpaths.

## What works end to end today

- The app installs with `npm install` and starts with `npm start`. No API keys or database are needed.
- Search by name, building code or keyword, with the best match first, a category filter, a Clear button, and helpful messages for empty or no-match searches (FR-02, FR-03, FR-06 to FR-08, QR-05).
- The map shows a marker for each of the 10 places; picking one zooms to it and circles it (FR-01, FR-04). The data loader rejects any record missing a required field.
- Picking a place opens a details panel with its name, category, description and address, and "Back to results" or Escape returns to the list (FR-05, FR-09). Everything works with the keyboard only (QR-04).
- From the details panel, "Directions to here" or "Directions from here" fills in one end of the route; after the other end is chosen, the route is drawn on the map along real footpaths, with green and red start and end dots, a distance, a walking time and step-by-step directions. A Swap button reverses the route (FR-10, FR-11).
- 170 automated tests pass, covering 97.6% of statements and 90.9% of branches; mutation testing scores 77.6% (§4). Two browser checks confirm the map loads within 5 seconds and fits at 360 px and 1280 px (QR-02, QR-03).

## What does not work, or was not built

- Staff editing (FR-12, FR-13) was not built, because it needs logins and password storage for a COULD feature (§2.2).
- Walking directions cover the main campus inside Loop Road only; Canyon Creek Heights gets a "no route found" message (§6).
- Only 10 representative places are in the data, and most have no street address yet (§6).
- The app is not online. It runs on a laptop for the demo video.

## The single most important thing we learned

Agreeing early on the exact functions each part provides, and on the shape of a place record, let each part be built and tested on its own and then joined in one small file (`public/js/main.js`) without rewriting anyone's code.
