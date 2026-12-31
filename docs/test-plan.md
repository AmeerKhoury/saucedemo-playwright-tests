# Test plan

What is tested on [saucedemo.com](https://www.saucedemo.com), how, and when a test run counts as good.
The single test cases are in [test-cases.md](test-cases.md).

## Goal

A customer must be able to log in, find a product, put it in the cart and order it at the right price. The tests
show quickly if a change to the shop breaks any of this, and they document the bugs that are there today.

## Scope

**In scope**

- Login with all 6 accounts, rejected logins, logout and session
- Product list, sorting and product pages
- Cart
- Checkout: customer information, overview, totals, confirmation and PDF receipt
- Side menu and footer
- Dynamic catalog pages (lazy load, spinner, slider)
- Practice pages (frames, iframes, shadow DOM)
- Accessibility: the WCAG 2.2 rules of level A and AA that can be checked automatically

**Not in scope**

| What                                               | Why                                                             |
| -------------------------------------------------- | --------------------------------------------------------------- |
| Sign-up, search, filters, quantities, real payment | The site does not have them                                     |
| Pages of other websites (Sauce Labs, social media) | Only the link address is checked                                |
| API and database                                   | The shop runs in the browser and has no own API                 |
| Load testing                                       | It is a public site that belongs to someone else                |
| Accessibility with a real screen reader            | Needs a person, automatic checks find only part of the problems |
| Visual comparison, real phones                     | Not covered yet                                                 |

## Risks and priorities

The areas where a failure costs a customer or money the most are tested the most.

| Priority | Area                           | What could go wrong                                         |
| -------- | ------------------------------ | ----------------------------------------------------------- |
| High     | Login and session              | Customers are locked out, or strangers get in               |
| High     | Cart and checkout              | Wrong product, wrong price, or the order cannot be finished |
| Medium   | Product list, sorting, details | Customers see wrong prices or cannot find a product         |
| Low      | Menu, footer, dynamic catalog  | Annoying, but shopping still works                          |
| Medium   | Accessibility                  | Customers with a disability cannot read or use a page       |
| Low      | Practice pages                 | Not part of the shop                                        |

## Approach

All test cases are automated as end-to-end tests with Playwright and TypeScript. They use the site like a customer
does: through the browser.

How the test cases were chosen:

- **Equivalence partitioning:** one test per group of inputs that should behave the same, such as an unknown user, a
  wrong password or a locked account.
- **Boundary values:** product id 5 is the last one that exists, so ids 6 and -1 are tested. Empty fields and very
  long names are tested too.
- **State changes:** the cart is checked after a reload, after logout and login, and after a finished order.
- **Error guessing:** browser "back", opening addresses directly, SQL injection, spaces around a username.

## Environment

|               |                                                                                       |
| ------------- | ------------------------------------------------------------------------------------- |
| Site          | <https://www.saucedemo.com>, or another copy set with `BASE_URL`                      |
| Browsers      | Chromium, Firefox and WebKit (the engine of Safari), desktop size                     |
| Phone         | Chromium with the screen of a Pixel 7, only the `@smoke` tests                        |
| Where it runs | On a local computer, and on GitHub Actions (Ubuntu) after every push and pull request |

## Test data

- The 6 accounts and their password are public. The login page shows them.
- Products and prices are fixed, so they are kept in [`data/products.ts`](../data/products.ts).
- Every test starts in a new browser context with an empty cart, so there is nothing to clean up.
- Customer names are made up.

## When a run is good

**Before the tests start:** formatting, lint and type checks pass, and the site is online.

**The run passes when:**

- every test passes in all browsers
- no test is flaky (failed first, then passed on the retry)
- every known bug still behaves as described in its report

## Bugs

Every bug gets a number, a report in [BUGS.md](../BUGS.md) and a test with the same number. The test checks the
correct behaviour and is marked with `test.fail()`, so the run turns red when the bug is fixed and the mark has to go.

| Severity | Meaning                                                 | Example                           |
| -------- | ------------------------------------------------------- | --------------------------------- |
| Critical | Security problem, or an order is impossible             | BUG-11: login skipped by a cookie |
| High     | An important function is wrong or missing               | BUG-2: empty cart can be ordered  |
| Medium   | A function is wrong, but the customer can still shop    | BUG-1: total not rounded          |
| Low      | Small problem in looks or in a page that few people use | BUG-12: blank page                |

## Risks for the tests themselves

| Risk                                     | What is done about it                                                                                                |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The site is changed without notice       | Prices, texts and accounts are each kept in one place                                                                |
| The site is slow or offline              | Assertions wait for the page; a failed run keeps a screenshot, and a trace in CI                                     |
| A test passes although it checks nothing | The tests were run against broken copies of the shop, see the [project guide](project-guide.md#can-these-tests-fail) |

## Results

- [HTML report of the latest run](https://ameerkhoury.github.io/saucedemo-playwright-tests/)
- Reports of older runs, for 14 days, under **Artifacts** on the
  [Actions page](https://github.com/AmeerKhoury/saucedemo-playwright-tests/actions)
- Bug reports in [BUGS.md](../BUGS.md)
