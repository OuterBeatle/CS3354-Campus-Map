# 4 Testing and quality evidence

Owner: Part F, using everyone's test notes. Budget: 4 to 5 pages (the largest section).

<!-- Starting file made by Part A. Rules from the template:
  - Every oracle (expected result) must name its source: a requirement (FR/QR), an ADR, or a numbered use-case step. "Matches what the code did" is not a source.
  - §4.2 must have NONE rows for inputs we did not test. A table with no NONE rows is marked down.
  - §4.6 must name one specific kind of bug the tests would miss.
  Lines starting with TODO are notes; delete them before combining. -->

## 4.1 What we chose to test, and why

| What could go wrong | How bad would it be | What we did about it |
|---|---|---|
| Search returns the wrong place, or misses the right one (FR-02, FR-03) | High: UC-01 is the main use case | TODO |
| An empty or odd search crashes the page instead of showing a message (QR-05) | High: QR-05 is a MUST | TODO |
| A bad record in `places.json` puts a place in the wrong spot (QR-06) | Medium | TODO |
| TODO: one more, for example the route finder picks a longer path (FR-10) | | |

## 4.2 Partitions and boundaries

| Input | Classes the specification distinguishes | Boundary values | Test ID, or NONE |
|---|---|---|---|
| Search text (FR-02, QR-05) | TODO: empty · only spaces · matches one place · matches many · matches none · mixed case | TODO | TODO |
| Category filter (FR-06) | TODO: none chosen · valid category · unknown category | TODO | TODO |
| Place record (QR-06) | TODO: valid · missing name · missing position · position off campus | TODO | TODO |
| Route request (FR-10, FR-11) | TODO: two connected buildings · same building twice · building with no path · unknown building | TODO | TODO |
| Screen width (QR-03) | TODO: phone · desktop | 360 px · 1280 px | TODO |

## 4.3 Test inventory and oracle sources

| ID | What it exercises | Oracle: the expected result | Source of that oracle | Result |
|---|---|---|---|---|
| T1 | TODO | TODO | TODO: FR/QR/ADR/UC step | TODO |

## 4.4 Results

| | |
|---|---|
| Tests written / passing / failing | TODO: from `npm test` on the final commit |
| How the suite is run | `npm test` (all tests); `npm run test:coverage` (with coverage). TODO: add the mutation-testing command if used. |
| Any test that is flaky, and why | TODO |
| Defects these tests actually found | TODO: name each one and the commit that fixed it |

## 4.5 Two numbers, not one

| Measure | Value | What it does and does not tell a reader |
|---|---|---|
| Statement or line coverage | TODO | |
| Branch coverage | TODO | |
| Mutation score, or tests with no assertion | TODO | |
| Our one-sentence reading of the pair | TODO | |

## 4.6 What this suite cannot catch

TODO: one specific paragraph. Candidates: place positions typed wrong in `places.json` (the tests read the same file, so they agree with the mistake); the OpenStreetMap tile server being slow or down; how the page looks on a real phone.

## 4.7 Known defects and limitations

| ID | What is wrong | Effect on the user | Why it is still here |
|---|---|---|---|
| D1 | TODO | | |
