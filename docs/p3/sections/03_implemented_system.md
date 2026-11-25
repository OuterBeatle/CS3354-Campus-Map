# 3 The implemented system

Owner: Jay Windisch (Part A). Budget: 3 to 4 pages.

<!-- Lines starting with TODO are notes to fill in later. Delete them before combining. -->

## 3.1 Build and run from a clean clone

| Step | Instructions |
|---|---|
| Prerequisites and versions | TODO: copy from README once the tools are picked |
| Clone | `git clone <repo-url>` then `cd CS3354-Campus-Map` |
| Build (one command, if possible) | TODO |
| Run | TODO |
| Run the tests | TODO |
| Configuration not in the repository | None. No passwords, API keys, or personal data are needed or stored. |
| Verified by (name, machine, date) | TODO: the Part F person, from Appendix B |

## 3.2 Component inventory

These rows are the four components from P2 §6.3.

| Component (from P2 §6.3) | What it does | Where the code is | State |
|---|---|---|---|
| Map renderer | Shows the map and markers and handles what the user clicks and types (Part E). The place details panel belongs here too (Part A). | TODO | Not built yet |
| Search engine | Finds places by name or keyword and filters them by category (Part C) | TODO | Not built yet |
| Routing engine | Finds the shortest walking route between two places (Part D) | TODO | Not built yet. Conditional (FR-10, FR-11) |
| Database interface | Loads and checks the campus place data for the other components (Part B) | TODO | Not built yet |

Use one of: Complete · Partial · Not built · Replaced (the design said one thing, the code does another, so explain in §3.3).

## 3.3 Deviations from the approved design

TODO: fill in from what the team actually builds. These are the likely candidates to check:

| What the design said | What the code does | Why, and who decided |
|---|---|---|
| P2 §6.4: components run on a cloud host and data sits in a separate database instance | TODO: hosting decision (laptop for the demo, or online) | TODO |
| P2 §6.3 Database interface "retrieves data from external data source" | TODO: likely a local data file instead of a live external source | TODO |
| P2 §6.3 Routing engine provides a Route API | TODO: built, or dropped (then also listed in §2.2) | TODO |
| FR-12, FR-13 staff editing: no component assigned in P2 | TODO: still not built, or a new component was added | TODO |
