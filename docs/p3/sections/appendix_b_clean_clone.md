## Appendix B: Clean-clone build transcript

Owner: Part F.

<!-- Starting file made by Part A. Follow §3.1 and the README on your own computer, starting from an empty folder. You must not be the person who wrote the README (Jay). Paste the whole terminal session, including any failures and how they were fixed. Lines starting with TODO are notes; delete them before combining. -->

Run by: Cyril Canete, on Windows 10 (build 19045.7846), December 9, 2026.

```text
C:\Users\canet\Downloads\CS3354\project>git clone --branch main https://github.com/OuterBeatle/CS3354-Campus-Map.git CampusCompass-P3-verify
Cloning into 'CampusCompass-P3-verify'...
remote: Enumerating objects: 378, done.
remote: Counting objects: 100% (378/378), done.
remote: Compressing objects: 100% (273/273), done.
remote: Total 378 (delta 148), reused 231 (delta 81), pack-reused 0 (from 0)
Receiving objects: 100% (378/378), 3.82 MiB | 7.95 MiB/s, done.
Resolving deltas: 100% (148/148), done.

C:\Users\canet\Downloads\CS3354\project>cd CampusCompass-P3-verify

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>git rev-parse --short HEAD
e984ecc

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>node --version
v26.14.0

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>npm --version
11.21.3

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>npm install
npm warn deprecated whatwg-encoding@3.1.1: Use @exodus/bytes instead for a more spec-conformant and faster implementation
npm warn deprecated glob@10.5.0: Old versions of glob are not supported, and contain widely publicized security vulnerabilities, which have been fixed in the current version. Please update. Support for old versions may be purchased (at exorbitant rates) by contacting i@izs.me

added 568 packages, and audited 569 packages in 33s

113 packages are looking for funding
  run `npm fund` for details

22 moderate severity vulnerabilities

To address issues that do not require attention, run:
  npm audit fix

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
npm warn install-scripts 1 package has install scripts not yet covered by allowScripts:
npm warn install-scripts   @parcel/watcher@2.6.0 (install: node scripts/build-from-source.js)
npm warn install-scripts
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>npm test

> campuscompass@1.0.0 test
> jest

 PASS  tests/unit/database.test.js
  ● Console

    console.warn
      Skipping record 1: Place must be an object

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:56:28)

    console.warn
      Skipping record 2: Missing or invalid name

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:56:28)

    console.warn
      Skipping record 3: Missing or invalid category

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:56:28)

    console.warn
      Skipping record 4: Missing or invalid latitude

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:56:28)

    console.warn
      Skipping record 5: Missing longitude

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:56:28)

    console.warn
      Skipping record 2: Missing or invalid category

      40 |   if (!validation.ok)
      41 |     {
    > 42 |     console.warn(`Skipping record ${index + 1}: ${validation.reason}`);
         |             ^
      43 |     return false;
      44 |   }
      45 |

      at warn (server/database.js:42:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:83:12)

    console.warn
      Skipping duplicate place ID: ecss

      46 |   if (seenPlaceIds.has(place.id))
      47 |     {
    > 48 |     console.warn(`Skipping duplicate place ID: ${place.id}`);
         |             ^
      49 |     return false;
      50 |   }
      51 |

      at warn (server/database.js:48:13)
          at Array.filter (<anonymous>)
      at filter (server/database.js:37:21)
      at Object.loadPlaces (tests/unit/database.test.js:110:12)

 PASS  tests/unit/search.test.js
 PASS  tests/unit/map.test.js
 PASS  tests/unit/app.test.js
 PASS  tests/unit/directions-ui.test.js
 PASS  tests/unit/details-panel.test.js
 PASS  tests/unit/combine-sections.test.js
 PASS  tests/unit/search-ui.test.js
 PASS  tests/unit/main.test.js
 PASS  tests/unit/routing.test.js
 FAIL  tests/e2e/app.e2e.test.js (10.86 s)
  ● whole app, start to finish › QR-05: 20 invalid or empty searches all show a helpful message

    thrown: "Exceeded timeout of 5000 ms for a test.
    Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

      at _getError (node_modules/jest-circus/build/jestAdapterInit.js:1985:12)
          at Array.map (<anonymous>)

    Cause:
        thrown: "Exceeded timeout of 5000 ms for a test.
        Add a timeout value to this test to increase the timeout, if this is a long-running test. See https://jestjs.io/docs/api#testname-fn-timeout."

          197 |   });
          198 |
        > 199 |   test('QR-05: 20 invalid or empty searches all show a helpful message', async () => {
              |   ^
          200 |     const { $, searchFor } = await openApp();
          201 |     const bad = ['', ' ', '   ', '!!!', '%%%', '???', '<>', '--', '...', '@#$',
          202 |       'x'.repeat(101), 'zzzz', 'qqqqq', 'not a building', '12345678', 'ecss!!!zz', '****', '()', '\t', 'xyzzy'];

          at test (tests/e2e/app.e2e.test.js:199:3)
          at Object.describe (tests/e2e/app.e2e.test.js:71:1)

Test Suites: 1 failed, 10 passed, 11 total
Tests:       1 failed, 169 passed, 170 total
Snapshots:   0 total
Time:        12.471 s
Ran all test suites.

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>npm start

> campuscompass@1.0.0 start
> node server/index.js

CampusCompass is running. Open http://localhost:3000 in a browser.
Loaded 10 places. Press Ctrl+C to stop.


C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>npm test -- --runInBand --no-cache --testTimeout=15000 --silent

> campuscompass@1.0.0 test
> jest --runInBand --no-cache --testTimeout=15000 --silent

 PASS  tests/unit/details-panel.test.js
 PASS  tests/e2e/app.e2e.test.js (10.613 s)
 PASS  tests/unit/routing.test.js
 PASS  tests/unit/directions-ui.test.js
 PASS  tests/unit/search-ui.test.js
 PASS  tests/unit/database.test.js
 PASS  tests/unit/search.test.js
 PASS  tests/unit/main.test.js
 PASS  tests/unit/map.test.js
 PASS  tests/unit/app.test.js
 PASS  tests/unit/combine-sections.test.js

Test Suites: 11 passed, 11 total
Tests:       170 passed, 170 total
Snapshots:   0 total
Time:        14.366 s

C:\Users\canet\Downloads\CS3354\project\CampusCompass-P3-verify>
```

**Browser check (FR-08).** Searching for `zzzz` in CampusCompass returned zero results and displayed the following message.

> No places match your search. Check the spelling or try a building code like "ECSS".
