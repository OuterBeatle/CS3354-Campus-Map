# 6 Limitations, risks, and what we would do next

Owner: Part D (Arsh Heer). Drafted by Jay Windisch for Arsh to check and edit. Budget: ½ to 1 page. Three to five items.

<!-- DRAFT for Arsh: change or add anything from your side of the routing work. -->

| Limitation | Risk it creates | First thing we would do next |
|---|---|---|
| Directions cover only the main campus inside Loop Road. Canyon Creek Heights North gets "no route found". | A student going to or from the residence halls gets no route and has to find their own way. | Widen the area in `scripts/build-walkways.mjs` and rerun it; the routing code does not need to change. |
| Walkways come from OpenStreetMap, which can be out of date. Routes join each building at the nearest path, not at a real door. | A route can use a path that is closed for construction, or end at the wrong side of a building. | Add building entrances from OpenStreetMap, and a way to mark a path as closed. |
| Only 10 places, typed by hand from UTD's public campus map. Most have no street address yet. | Users will search for buildings we don't have and get "no results". A typo in a position puts a pin in the wrong spot (QR-06 is only partly checked). | Load the full building list from OpenStreetMap or UTD, and add a test that compares each position with the source. |
| It runs only on a laptop with `npm start`; it is not hosted. | Nobody outside the team can use it, and QR-01 and QR-02 were timed on one computer only. | Host it on a free service and repeat the QR-01 and QR-02 checks on phones over campus Wi-Fi. |
| No staff editing (FR-12, FR-13 dropped). | Every data change needs a developer to edit `places.json` and restart the server. | A password-protected form that writes through the existing database interface and its validation. |
