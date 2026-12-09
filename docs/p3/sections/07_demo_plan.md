# 7 Demonstration plan (video)

Owner: Kaylee Vo (Part C, absent). Drafted by Jay Windisch so the section exists. Budget: ½ page.

<!-- P3 is a recorded video due 11 Dec 2026; there is no live demo. Fill in the speakers once the team agrees. -->

| | |
|---|---|
| The end-to-end scenario we will show | 1. UC-01: type "library", pick Eugene McDermott Library; the map zooms to it and the details open. Then "Back to results" (FR-09) and Clear (FR-07). 2. UC-01 by code: type "ECSS"; ECS South is first. 3. UC-03: choose the Parking category. 4. UC-02: on the library's details, press "Directions to here", choose Parking Structure 4 as the start (about 670 m, 8 minutes) and show the line along the footpaths with its start and end dots and the steps. Press Swap to reverse it. Then open ECS South and press "Directions from here", and pick the Student Services Building. 5. UC-02 alternate flows: "Directions to here" on CH7 says directions are not available; choosing CH7 in the To list gives "No walking route found". 6. QR-05: search "%%%" and an empty search to show the messages. 7. QR-03: the same page at phone width. 8. `npm test` running all tests, and `npm run check:browser` for QR-02 and QR-03. |
| Who presents which part | Part 1, the team (6 to 7 min): Arsh presents slides 1 to 5 and runs the scenario; Cyril presents slides 6 to 10. Part 2, about 2 minutes each in their own voice: Cyril (Part B, campus data and validation), Arsh (Part D, route finder and limitations), Jay (Part A, integration, and the search, map and testing work he picked up). Full outline: [docs/p3/VIDEO_PLAN.md](../VIDEO_PLAN.md) |
| How it is recorded | Each person screen-records their own segment of the app running locally with `npm start`, over the final slides (`docs/p3/slides/CampusCompass_P3_Video.pptx`). Jay joins the clips into one video and puts the link on the cover |
| If a take goes wrong | Re-record that step only; nothing is live |
| Data we will use | Campus places typed from UTD's public campus map, with map tiles from OpenStreetMap. Both are credited on the page (FR-14). No real personal data and no passwords or keys |
