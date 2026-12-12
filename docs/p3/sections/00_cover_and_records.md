# CampusCompass: UT Dallas Campus Map

Owner: Jay Windisch (Part A). Cover table and §0.1 to §0.3. §0.4 is in its own file (Part B).

<!-- Lines starting with TODO are notes to fill in later. Delete them before combining. -->

**Project Deliverable P3: Final System, Testing, Report, and Demo**
CE/CS/SE 3354 Software Engineering, Fall 2026

| | |
|---|---|
| Project title | CampusCompass: UT Dallas Campus Map |
| Team number and section | Team 11, section .003 |
| Team members (name · net ID) | Riven Amdal · RTA230000<br>Arsh Heer · ASH230010<br>Cyril Canete · CCC220007<br>Michael DeZeeuw · MGD220000<br>Kaylee Vo · KPV220001<br>Jay Windisch · DAL887067 |
| Repository URL | <https://github.com/OuterBeatle/CS3354-Campus-Map> |
| Release tag or final commit hash | Git tag `P3` on `main`: <https://github.com/OuterBeatle/CS3354-Campus-Map/tree/P3> |
| Demonstration | Recorded video, linked below |
| Demonstration video (anyone at UT Dallas can open) | [CampusCompass_P3_Team11_Final.mp4 on UT Dallas OneDrive (12:30)](https://cometmail-my.sharepoint.com/:v:/r/personal/dal887067_utdallas_edu/_layouts/15/stream.aspx?id=%2Fpersonal%2Fdal887067_utdallas_edu%2FDocuments%2FSoftware%20Engineering%20Campus%20Map%2FCampusCompass_P3_Team11_Final.mp4&share=cQqq3jG_U9O4QpN8EUeSU6KiEgUDz85OHLgFtvOGtFea8x7yAg&nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0) |
| Document version | 2.0 |
| Date | 11 December 2026 |

# 0 Records

## 0.1 Revision history

| Version | Date | Author | Summary of change |
|---|---|---|---|
| 0.1 | 17 Oct 2026 | Riven Amdal, Cyril Canete, Michael Dezeeuw, Arsh Heer, Kaylee Vo, Jay Windisch | P1 proposal and requirements baseline |
| 1.0 | 8 Nov 2026 | Riven Amdal, Cyril Canete, Michael Dezeeuw, Arsh Heer, Kaylee Vo, Jay Windisch | P2 baseline (commit `8cd4769`) |
| 2.0 | 11 Dec 2026 | Riven Amdal, Cyril Canete, Michael Dezeeuw, Arsh Heer, Kaylee Vo, Jay Windisch | P3 final: working system, testing, traceability, demo plan |

<!-- The P2 cover says "Git tag P2", but the repository has no tags. Either add the P2 tag to commit 8cd4769 or keep citing the commit hash, as above. -->

## 0.2 Individual contribution record for P3

<!-- Each person fills in their own row. Name the files and sections, not the activity. Every commit listed here must be on main by the deadline. -->

| Team member | What this person produced for P3 (name the sections and files) | Evidence | Verifiable at |
|---|---|---|---|
| Riven Amdal | No P3 work on `main` and no §8 or §9 entry submitted. P2: §6 (`2a548cf`, `0c48cf4`) | None for P3 | github.com/OuterBeatle/CS3354-Campus-Map |
| Arsh Heer | Developed the route-finding functionality using the `findShortestPath` function and Dijkstra’s algorithm. Created the standalone navigation prototype in `CampusCompass_Demo/` and contributed the P3 presentation slides. The routing algorithm was integrated into `server/routing.js` and uses the OpenStreetMap walkway network developed by Jay. Supports UC-02, FR-10 (partially: main campus only), and FR-11. | Route-finding implementation: `server/routing.js`; tests: `tests/unit/routing.test.js` (T9–T12, T24, T25); run verification with `npx jest tests/unit/routing.test.js`. Demonstration: ECS South to Student Services Building, plus the no-route-found case for Canyon Creek Heights North. | [Commit `f87da0b`](https://github.com/OuterBeatle/CS3354-Campus-Map/commit/f87da0b), [Routing implementation](https://github.com/OuterBeatle/CS3354-Campus-Map/blob/main/server/routing.js), [Routing tests](https://github.com/OuterBeatle/CS3354-Campus-Map/blob/main/tests/unit/routing.test.js), and [GitHub repository](https://github.com/OuterBeatle/CS3354-Campus-Map) |
| Cyril Canete (`cyrilcanete`) | Part B campus dataset (`server/data/places.json`), loader and validation (`server/database.js`), 13 database tests (`tests/unit/database.test.js`), S-01, updates to §§0.4 and 2, and the Appendix B clean-clone verification. | Jay approved my Part B PR #1 and my report and clean-clone PR #4. I reviewed and approved Jay’s video-plan PR #3 and QR-05 timeout PR #5. My clean-clone rerun passed all 170 tests. | [Implementation commit](https://github.com/OuterBeatle/CS3354-Campus-Map/commit/c879581), [Jay’s approval of PR #1](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/1#pullrequestreview-6253383729), [my review of PR #3](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/3#pullrequestreview-6271509862), [my PR #4](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/4), [my review of PR #5](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/5#pullrequestreview-6271976931), and Appendix B |
| Michael DeZeeuw | Took Part E (traceability) in the work split; merged PR #2, the integrated app, into `main`; edited the §5 owner line; wrote his §9 AI-use log (`09_michael.md`). The §5 text was drafted by Jay. No §8 entry submitted | `f7917be`, `d75ec96`, `26f2bd3`, `e984ecc` | github.com/OuterBeatle/CS3354-Campus-Map |
| Kaylee Vo | Took Part C (search) in the work split. No other P3 work on `main` and no §8 or §9 entry submitted. The search code and §7 were written by Jay (`e75b3e0`) | `f7a7879` | github.com/OuterBeatle/CS3354-Campus-Map |
| Jay Windisch | Part A: project setup and README; details panel (`public/js/details-panel.js`, `public/css/details-panel.css`) and its tests; server and page wiring (`server/app.js`, `server/index.js`, `public/js/main.js`); report build script (`scripts/combine-sections.js`). Joined all parts on `p3/integration` and built the parts no one had taken: search (`server/search.js`, `public/js/search-ui.js`), map (`public/js/map.js`), directions screen and walkway map (`public/js/directions-ui.js`, `scripts/build-walkways.mjs`), end-to-end tests, mutation testing and browser checks. Report: §0 to §0.3, §1, §3, Appendix C; drafts of §2 and §4 to §7 for their owners. | `85a6963`, `51254ed`, `e75b3e0`, `51ca0d5`, `9baf69e`, `4d5fab4`, `50bea4a`, `01b4a25`, `cf6127d`; [PR #2](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/2) | github.com/OuterBeatle/CS3354-Campus-Map |

## 0.3 Where your evidence lives

| | |
|---|---|
| Repository URL (code, tests, diagram sources) | <https://github.com/OuterBeatle/CS3354-Campus-Map> |
| Access: public, or instructor has read access? | Public (checked 9 Dec 2026) |
| Document collaboration platform, if not Git | None. The report is written as Markdown files in `docs/p3/sections/` in the same repository, so every section has commit history. |
| Appendix A supplied? | Not needed, because the report was written in Git. |
