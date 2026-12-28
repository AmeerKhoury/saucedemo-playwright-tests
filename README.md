# Sauce Demo end-to-end tests

[![Playwright tests](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml)

Automated UI tests for the demo shop [saucedemo.com](https://www.saucedemo.com), written with
[Playwright](https://playwright.dev) and TypeScript. They run in Chromium, Firefox and WebKit on every push.

## What is tested, and why

| Area         | Tests                                                                        | Why it matters                                |
| ------------ | ---------------------------------------------------------------------------- | --------------------------------------------- |
| Login        | Valid login, slow account, 6 rejected logins with their exact error messages | Nobody can buy anything without it            |
| Session      | Protected pages without login, logout, browser "back" after logout           | Protects the customer's account               |
| Product list | Names, prices, images, all 4 sort orders, product page                       | Customers decide based on this information    |
| Cart         | Add, remove, badge count, cart kept across pages and logins, reset           | A lost or wrong cart is a lost sale           |
| Checkout     | Full order, item total, tax and grand total, required fields, cancel         | Money is involved, so it is the riskiest area |
| Known bugs   | 4 bugs in the `problem_user` account, each with a [bug report](BUGS.md)      | Shows when a known bug is fixed               |

The most important path of each area is tagged `@smoke` for a quick check.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm ci
npx playwright install
npm test
```

| Command                 | What it does                                |
| ----------------------- | ------------------------------------------- |
| `npm test`              | All tests in all three browsers             |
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
data/       Users, products and checkout data
tests/      The tests, one file per area
```

## Design decisions

- **Page Objects hold locators and actions, tests hold assertions.** When the UI changes, only one file changes.
- **Every test starts in a fresh browser context.** Tests don't depend on each other and run in parallel.
- **Locators are scoped to their page.** The site reuses the same `data-test` names on several pages, so an unscoped
  locator can match the old page during navigation and make a test flaky.
- **No fixed waits.** Playwright's assertions retry until the page is ready.
- **Locators use the site's `data-test` attributes**, or roles and visible text where that reads better.
- **Totals are calculated in the test** from the product prices, instead of copying the numbers from the page.
- **Known bugs use `test.fail()`.** The test describes the correct behaviour, so it reports when the bug is gone.

## CI

[GitHub Actions](.github/workflows/tests.yml) checks formatting, linting and types, then runs all tests.
The HTML report of each run can be downloaded from the run's page, under **Artifacts**.
