## 0.4 Changes since P2

Owner: Cyril Canete (Part B). One row per piece of P2 feedback, and what we did about it. "No change, and here is why" is fine.

<!-- Lines starting with TODO are notes to fill in later. Delete them before combining. -->
| P2 feedback or finding | What we changed | Where to see it |
|---|---|---|
| The graded P2 submission was missing the changes-since-P1 section. | P3 includes a revision history and this change log. This table records the response to each feedback item and points to supporting evidence. | §0.1 and §0.4 |
| The graded P2 submission was missing its open-questions section. | S-01 resolved whether the loader could accept the curated data sample. The final routing scope and remaining system limitations still need to be recorded against the build the team delivers. | [S-01](../../../spikes/s-01/README.md), §2.2, and §6 |
| The graded P2 submission lacked a baseline declaration. | The P3 revision history identifies `8cd4769` as the P2 baseline. The final P3 commit hash is pending. | §0.1 and cover |
| The P2 use-case self-review marked every check N/A. | The P3 use-case review is still open. The team needs to record what it observed on the main and alternate flows of the actual demo scenario. | P2 §4.3 and P3 §7 |
| The professor found only one expanded use case and one nontrivial step in the graded P2 submission. | The shared P2 working document contains expanded UC-01, UC-02, and UC-03. The P3 demo plan centers on UC-01. Delivered behavior and test evidence will be recorded against the final build. | P2 working document §4.2 and P3 §2, §5, and §7 |
| Cyril's P2 contribution record lacked evidence of reviewing or merging a teammate's PR. | Cyril opened PR #1 for the campus dataset, loader, and tests. A teammate's review of PR #1 and Cyril's own review of a teammate's PR are pending. | [PR #1](https://github.com/OuterBeatle/CS3354-Campus-Map/pull/1), §0.2, and §8 |
| The P2 S-01 experiment was pending. | The Express loader accepted all 10 records in the curated sample. It loaded 10 and rejected 0 in 0.392 ms in one local run. | [S-01 results](../../../spikes/s-01/README.md) |
| The P2 wording for FR-07 through FR-09 was provisional. | P3 retains the P2 IDs. Proposed mapping for team confirmation: FR-07 to search and results (FR-02 and FR-03), FR-08 to selection and highlighting (FR-04), and FR-09 to location details (FR-05). | §2.1 and §5.1 |
| Staff editing was deferred (FR-12, FR-13, UC-05). | The team dropped staff editing from P3. Campus data for the Express build is maintained in `places.json` and validated when loaded. | §2.2 and [loader code](../../../server/database.js) |
| The team limited the scope of walking directions (FR-10 and FR-11). | The standalone demo has navigation. The report will record the supported routes and no-route behavior once the team confirms the delivered build. | [Navigation commit](https://github.com/OuterBeatle/CS3354-Campus-Map/commit/f87da0b57657f63ed9371933234ecd1cff81ab30), §2.2, and §3.3 |