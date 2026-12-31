# Project guide

How the project is built, how the files work together, and why it is done this way.

## Tools

| Tool             | Used for                                                           |
| ---------------- | ------------------------------------------------------------------ |
| Playwright       | Controls the browsers, runs the tests, makes the report            |
| TypeScript       | JavaScript with types, so many mistakes show up before a test runs |
| ESLint, Prettier | Find common mistakes and keep the formatting the same everywhere   |
| axe              | Checks pages for accessibility problems                            |
| pdfjs-dist       | Reads the text of the PDF receipt                                  |
| GitHub Actions   | Runs everything after each push                                    |

## Files

```text
tests/                 The tests, one file per area
pages/                 Page Objects: where things are on a page, and what can be done there
fixtures/test.ts       Prepares the page objects for the tests, including the login
data/                  Accounts, products and prices, customer data
utils/accessibility.ts Checks a page with axe
utils/pdf.ts           Reads the PDF receipt
docs/                  Test plan, test cases and this guide
BUGS.md                Bug reports
playwright.config.ts   Browsers, site address, retries, report
.github/workflows/     The GitHub Actions workflow
```

## How a test works

This is CART-04 from [`tests/cart.spec.ts`](../tests/cart.spec.ts):

```ts
test('CART-04: product can be removed from the list', async ({ inventoryPage, header }) => {
  await inventoryPage.addToCart(backpack.name);
  await expect(inventoryPage.addButton(backpack.name)).toBeHidden();

  await inventoryPage.removeFromCart(backpack.name);

  await expect(inventoryPage.addButton(backpack.name)).toBeVisible();
  await expect(header.cartBadge).toBeHidden();
});
```

1. The test asks for `inventoryPage` and `header`. These are **fixtures** from `fixtures/test.ts`.
2. The `inventoryPage` fixture opens the site, logs in and waits for the products. The test starts on a page that is
   ready.
3. `addToCart` is a method of the **Page Object** in `pages/inventory.page.ts`. It finds the product by name and clicks
   its button.
4. `backpack.name` comes from `data/products.ts`, so names and prices are written down only once.
5. `expect` checks the result. It keeps trying for up to 5 seconds, so the test needs no fixed waiting time.

## Decisions

**Page Objects have the locators and actions, tests have the checks.** If a button changes, only one file has to change.

**Every test starts from zero.** Each one gets a new browser context and logs in itself. Tests can run in any order and
at the same time, and a failed test does not break the next one.

**Locators use `data-test` attributes, or roles and visible text.** The site has `data-test` attributes for testing, and
they change less often than CSS classes. CSS is only used where there is nothing better.

**Locators only search inside their own page.** The product list, the product page and the cart use the same `data-test`
names. While one page changes to the next, a locator for the whole document could still find the old page.

**Totals are calculated in the test.** `expectedTotals` adds the prices and 8% tax. Comparing the page with numbers from
the same page would prove nothing.

**Similar cases share one test.** The 15 rejected logins are a list of data and a loop. Each one is still reported as
its own test.

**Known bugs use `test.fail()`.** The test checks the correct behaviour, so it fails while the bug exists, and Playwright
expects that. When the bug is fixed, the run turns red and the mark can be removed. In the list output these tests show
✘ but count as passed.

**A flaky test fails the run.** On GitHub a failed test is tried once more to record a trace. If it passes the second
time, the run still fails, because a test that only works sometimes cannot be trusted.

## Timing problems and their fixes

These made some tests fail now and then, mostly on a busy computer. Longer waiting times would only have hidden them.

| Problem                                            | Cause                                                                                                         | Fix                                                                                                 |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| The side menu opened, but its links were invisible | The closed menu hides itself half a second after a page opens, even if it was opened in the meantime (BUG-34) | `header.waitUntilReady()` waits until the menu is on the page and hidden                            |
| The first name at checkout got lost                | The same menu takes the focus away from the field when the page opens                                         | `checkoutPage.waitForForm()` waits for the form, then for the hidden menu, before anything is typed |
| A click on "Back Home" did nothing                 | The button moved down when the image above it loaded                                                          | `checkoutPage.finish()` waits for the image                                                         |

## Can these tests fail?

A test that always passes is useless, so the tests were also run on a local copy of the shop, made from its
[public source code](https://github.com/saucelabs/sample-app-web):

- The copy was broken in 46 ways, one at a time, such as a wrong tax rate or a login that accepts any password. At least
  one test failed each time.
- The known bugs were fixed in the copy, and the accessibility bugs directly in the open page. Every bug test noticed it.

To use another copy of the shop, set `BASE_URL`:

```bash
# Windows Command Prompt
set BASE_URL=http://localhost:3000
npm test

# macOS and Linux
BASE_URL=http://localhost:3000 npm test
```

## Accessibility checks

`findWcagProblems` in `utils/accessibility.ts` scans the open page with axe and returns a list of broken WCAG rules. The
test expects an empty list, so a failed test shows the rule and the element.

- The rules are the ones of WCAG 2.2, level A and AA. Laws and companies usually ask for this level.
- Pages with a known bug leave out only the rule of that bug. All other rules are still checked, and the bug has its own
  test.
- BUG-36 and BUG-37 are recommendations of axe, not WCAG rules, so they have their own tests with one rule each.
- An empty list does not mean that a page is perfect. Whether a text makes sense in a screen reader, for example, still
  needs a person.

## GitHub Actions

[`tests.yml`](../.github/workflows/tests.yml) runs after every push and pull request:

1. Install the exact package versions from `package-lock.json` (`npm ci`)
2. Check formatting, lint and types. These are fast, so they come first
3. Install the browsers and run all tests
4. Save the HTML report, also when a test failed
5. On `main`, put the report online at <https://ameerkhoury.github.io/saucedemo-playwright-tests/>

The report is published by a second job, `publish-report`. Only that job may write to GitHub Pages.

## Adding a test

1. Add the case to [test-cases.md](test-cases.md) with the next free id.
2. Write the test in the file of that area, with the id at the start of its name.
3. Add missing locators or actions to the page object, not to the test.
4. Run it with `npx playwright test -g "CART-13" --project=chromium`.
5. Make it fail once on purpose, for example with a wrong expected value, to see that it really checks something.
6. Run `npm run format`, `npm run lint` and `npm run typecheck`.

## When a test fails

1. `npm run report` opens the report with the error and a screenshot.
2. `npm run test:ui` shows the test step by step.
3. For a failed run on GitHub, download the report under **Artifacts**. It has a trace of the retry with every step.
4. Decide what it is: a bug in the shop, a change of the site, or a mistake in the test. A new bug gets a report in
   `BUGS.md` and a test with `test.fail()`.
