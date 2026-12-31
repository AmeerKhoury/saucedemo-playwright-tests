# Sauce Demo end-to-end tests

[![Playwright tests](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions/workflows/tests.yml)

Automated UI tests for the demo shop [saucedemo.com](https://www.saucedemo.com), written with
[Playwright](https://playwright.dev) and TypeScript. On every push they run against the real site in Chromium,
Firefox and WebKit, and the most important ones also with a phone-sized screen.

The tests also document **19 bugs in the shop itself**, besides the 20 planted in its test accounts.

**[See the report of the latest run](https://ameerkhoury.github.io/saucedemo-playwright-tests/)**

## Documentation

- [Test plan](docs/test-plan.md): scope, risks, approach, and when a run is good
- [Test cases](docs/test-cases.md): all 116 cases, with the same ids as the automated tests
- [Bug reports](BUGS.md): 39 bugs with steps, expected and actual result
- [Project guide](docs/project-guide.md): how the code works and why it is built this way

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
| Accessibility   | Every page of the shop against the WCAG 2.2 A and AA rules that [axe](https://github.com/dequelabs/axe-core) can check                   |
| Known bugs      | 39 bugs, one test each                                                                                                                   |

**What saucedemo.com does not have:** sign-up, search, filters, product quantities and a real payment step. The shop
only offers fixed accounts, sorting, and a fixed payment method on the overview page, so those are what is tested.
Links to other websites are checked by their address, not opened.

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
tests/      The tests, one file per area
pages/      Page Objects: locators and actions for each page
fixtures/   Page objects ready to use in the tests, including the login
data/       Accounts, products and customer data
utils/      Accessibility scan and PDF receipt reader
docs/       Test plan, test cases and project guide
```

## CI

[GitHub Actions](.github/workflows/tests.yml) checks formatting, linting and types, then runs all tests.
After each run on `main`, the [HTML report](https://ameerkhoury.github.io/saucedemo-playwright-tests/) is put online with GitHub Pages. The reports of older runs can be
downloaded from the run's page, under **Artifacts**.
