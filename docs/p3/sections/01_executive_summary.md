# 1 Executive summary

Owner: Jay Windisch (Part A). Budget: one page, no more.

<!-- DRAFT. Finish this last, after §2 to §6 exist (about 7 Dec). Lines starting with TODO depend on other parts. -->

## What we built, in two sentences

CampusCompass is a web app that runs on a laptop and helps students and visitors find places on the UTD campus: they can search by name or keyword, filter by category, see the place on an OpenStreetMap map, and read its details. It is built with Node.js, Express, Leaflet, and a JSON list of places typed in from UTD's public campus map, with walking directions between a few main buildings.

## What works end to end today

- The app installs with `npm install` and starts with `npm start`. No API keys or database are needed.
- Picking a place opens a details panel with its name, category, address, and description, and "Back to results" returns to the list (FR-05, FR-09). The panel works with the keyboard only (QR-04).
- TODO: search and category filter (Part C), map and markers (Part E), place data and how many records (Part B), walking directions (Part D).
- TODO: test count, coverage, and mutation score from §4.

## What does not work, or was not built

- Staff editing (FR-12, FR-13) was not built, because it needs logins and password storage for a COULD feature (§2.2).
- Walking directions only cover a few main buildings (§6).
- The app is not online. It runs on a laptop for the demo.
- TODO: anything else from §2.2 and §6.

## The single most important thing we learned

Agreeing early on the exact functions each part provides, and on the shape of a place record, let six people build and test their parts at the same time without waiting on each other. TODO: confirm, or replace with what the team agrees was the biggest lesson.
