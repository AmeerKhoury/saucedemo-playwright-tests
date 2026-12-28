# Sauce Demo end-to-end tests

[![Playwright tests](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml)

Automated UI tests for the demo shop [saucedemo.com](https://www.saucedemo.com), written with
[Playwright](https://playwright.dev) and TypeScript. On every push they run against the real site in Chromium,
Firefox and WebKit, and the most important ones also with a phone-sized screen.

The project also documents **14 bugs in the shop itself**, besides the 20 planted in its test accounts.
See the [bug reports](BUGS.md).

## What is tested

| Area            | Covered                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Login           | All 6 accounts, keyboard login, 15 rejected logins (wrong case, extra spaces, SQL injection, script tag, 5,000 characters, empty fields) |
| Session         | 10 protected pages, logout, browser "back" after logout, expiry, made-up cookie, second tab                                              |
| Products        | Prices, descriptions, images, all 4 sort orders, every product page, invalid product addresses                                           |
| Cart            | Add, remove, all products at once, cart kept after reload and logout, reset                                                              |
| Checkout        | Full order, totals and tax, required fields, unusual names, cancel, browser "back", content of the PDF receipt                           |
| Navigation      | Side menu, footer links                                                                                                                  |
| Dynamic catalog | Lazy loading, loading spinner, slider                                                                                                    |
| Practice pages  | Frames, iframes and shadow DOM, up to 6 levels deep                                                                                      |
| Known bugs      | 34 bugs, one test each                                                                                                                   |

**What saucedemo.com does not have:** sign-up, search, filters, product quantities and a real payment step. The shop
only offers fixed accounts, sorting, and a fixed payment method on the overview page, so those are what is tested.
Links to other websites are checked by their address, not opened.

## Can these tests fail?

A test that can never fail is worthless, so this was checked on a local copy of the shop's
[public source code](https://github.com/saucelabs/sample-app-web):

- The copy was broken in 46 ways, one at a time, such as a wrong tax rate, a login that accepts any password, or a
  missing product. Every one of them makes at least one test fail.
- All 34 bugs were fixed in the copy. Every bug test reported that its bug was gone.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm ci
npx playwright install
npm test
```

| Command                 | What it does                                |
| ----------------------- | ------------------------------------------- |
| `npm test`              | All tests in all browsers                   |
| `npm run test:chromium` | All tests in Chromium only                  |
| `npm run test:smoke`    | Only the `@smoke` tests                     |
| `npm run test:headed`   | Chromium, with the browser window visible   |
| `npm run test:ui`       | Playwright's UI mode, good for debugging    |
| `npm run report`        | Opens the HTML report of the last run       |
| `npm run lint`          | ESLint, including Playwright-specific rules |

Set `BASE_URL` to run the tests against another copy of the shop.

## Project structure

```text
pages/      Page Objects: locators and actions for each page
fixtures/   Ready-made page objects for the tests, including a logged-in one
utils/      Helper that reads the text of the PDF receipt
data/       Users, products and checkout data
tests/      The tests, one file per area
```

## Design decisions

- **Page Objects hold locators and actions, tests hold assertions.** When the UI changes, only one file changes.
- **Every test starts in a fresh browser context.** Tests don't depend on each other and run in parallel.
- **Locators are scoped to their page.** The site reuses the same `data-test` names on several pages, so an unscoped
  locator can match the old page during navigation and make a test flaky.
- **No fixed waits.** Playwright's assertions retry until the page is ready. Where the site moves or hides things just
  after a page opens, the page objects wait for that to finish.
- **Locators use the site's `data-test` attributes**, or roles and visible text where that reads better.
- **Totals are calculated in the test** from the product prices, instead of copying the numbers from the page.
- **Known bugs use `test.fail()`.** The test describes the correct behaviour and is expected to fail. When the bug is
  fixed, the run turns red and the test can become a normal one. In the list output these tests show ✘ but count as
  passed.
- **A flaky test fails the run.** CI retries once to record a trace, but passing on the retry is not good enough.

## CI

[GitHub Actions](.github/workflows/tests.yml) checks formatting, linting and types, then runs all tests.
The HTML report of each run can be downloaded from the run's page, under **Artifacts**.
