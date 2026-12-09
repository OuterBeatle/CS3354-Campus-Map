# 7 Demonstration plan (video)

Owner: Kaylee Vo (Part C, absent). Drafted by Jay Windisch so the section exists. Budget: ½ page.

<!-- P3 is a recorded video due 11 Dec 2026; there is no live demo. Fill in the speakers once the team agrees. -->

| | |
|---|---|
| The end-to-end scenario we will show | 1. UC-01: type "library", pick Eugene McDermott Library; the map zooms to it and the details open. Then "Back to results" (FR-09) and Clear (FR-07). 2. UC-01 by code: type "ECSS"; ECS South is first. 3. UC-03: choose the Parking category. 4. UC-02: on the library's details, press "Directions to here", choose Parking Structure 4 as the start (about 670 m, 8 minutes) and show the line along the footpaths with its start and end dots and the steps. Press Swap to reverse it. Then open ECS South and press "Directions from here", and pick the Student Services Building. 5. UC-02 alternate flows: "Directions to here" on CH7 says directions are not available; choosing CH7 in the To list gives "No walking route found". 6. QR-05: search "%%%" and an empty search to show the messages. 7. QR-03: the same page at phone width. 8. `npm test` running all tests, and `npm run check:browser` for QR-02 and QR-03. |
| Who presents which part | TODO: one row per speaker. Suggested: Jay (project and page wiring, steps 1 and 7), Cyril (search, steps 2, 3 and 6), Arsh (routing, steps 4 and 5), test run (step 8) by whoever is free |
| How it is recorded | Screen recording of the app running locally with `npm start`, with each speaker's voice over their part. Edited into one video |
| If a take goes wrong | Re-record that step only; nothing is live |
| Data we will use | Campus places typed from UTD's public campus map, with map tiles from OpenStreetMap. Both are credited on the page (FR-14). No real personal data and no passwords or keys |
