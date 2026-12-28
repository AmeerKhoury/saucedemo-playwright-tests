# Bug reports

saucedemo.com has a `problem_user` account with bugs planted on purpose for testers to find.
These four are covered by [`tests/known-bugs.spec.ts`](tests/known-bugs.spec.ts).

All reports share these preconditions: log in at <https://www.saucedemo.com> as `problem_user` with password
`secret_sauce`. None of the bugs happen with `standard_user`.

## BUG-1: All products show the same wrong image

**Severity:** Medium

1. Look at the product list.

**Expected:** each product shows its own image.
**Actual:** all 6 products show the same placeholder image.

## BUG-2: Sorting the product list does nothing

**Severity:** Medium

1. On the product list, choose "Name (Z to A)" in the sort menu.

**Expected:** the list is reordered and starts with "Test.allTheThings() T-Shirt (Red)".
**Actual:** the order does not change and the menu still shows "Name (A to Z)".

## BUG-3: Product link opens a different product

**Severity:** High. The customer can add the wrong product to the cart.

1. On the product list, click "Sauce Labs Backpack".

**Expected:** the page of "Sauce Labs Backpack" opens.
**Actual:** the page of "Sauce Labs Fleece Jacket" opens.

## BUG-4: Last name cannot be entered at checkout

**Severity:** Critical. No order can be completed.

1. Add "Sauce Labs Backpack" to the cart.
2. Open the cart and click "Checkout".
3. Type a first name, then type a last name.

**Expected:** the last name appears in the "Last Name" field.
**Actual:** "Last Name" stays empty and the typed text replaces the first name. "Continue" then shows
"Error: Last Name is required".
