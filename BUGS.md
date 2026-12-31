# Bug reports

Every bug here has an automated test with the same number, in
[`tests/bugs-shop.spec.ts`](tests/bugs-shop.spec.ts) or
[`tests/bugs-test-accounts.spec.ts`](tests/bugs-test-accounts.spec.ts).

Log in at <https://www.saucedemo.com> with the account named in the section and the password `secret_sauce`,
unless the steps say otherwise. Start each report with an empty cart.

## Bugs in the shop

These happen with the normal account, `standard_user`.

### BUG-1: Item total is not rounded to cents

**Severity:** Medium

1. Add "Sauce Labs Bike Light" and "Sauce Labs Fleece Jacket" to the cart, in this order.
2. Check out and fill in any customer information.

- **Expected:** "Item total: $59.98".
- **Actual:** "Item total: $59.980000000000004".

### BUG-2: An empty cart can be ordered

**Severity:** High

1. Open the empty cart and click "Checkout".
2. Fill in any customer information, then click "Continue" and "Finish".

- **Expected:** the shop does not accept an order without products.
- **Actual:** an order over $0.00 is confirmed with "Thank you for your order!".

### BUG-3: "Reset App State" does not reset the product buttons

**Severity:** Low

1. Add "Sauce Labs Backpack" to the cart.
2. Open the menu and click "Reset App State".

- **Expected:** the cart is empty and the button says "Add to cart" again.
- **Actual:** the cart is empty, but the button still says "Remove".

### BUG-4: A customer sees the cart of the previous customer

**Severity:** High

1. Add a product to the cart and log out.
2. Log in as `visual_user` in the same browser.

- **Expected:** the cart is empty.
- **Actual:** the cart holds the product of `standard_user`.

### BUG-5: Checkout accepts a name of only spaces

**Severity:** Medium

1. Add a product and go to checkout.
2. Type one space in each of the three fields and click "Continue".

- **Expected:** "Error: First Name is required".
- **Actual:** the overview opens, and the order can be finished without a name or address.

### BUG-6: Order confirmation opens without an order

**Severity:** Medium

1. Add a product to the cart.
2. Open <https://www.saucedemo.com/checkout-complete.html>.

- **Expected:** the shop goes back to the cart.
- **Actual:** "Thank you for your order!" appears, although nothing was ordered.

### BUG-7: Customer information can be skipped

**Severity:** High

1. Add a product to the cart.
2. Open <https://www.saucedemo.com/checkout-step-two.html>.

- **Expected:** the shop asks for the customer information first.
- **Actual:** the overview opens and the order can be finished without a name or address.

### BUG-8: A product that does not exist can be added to the cart

**Severity:** Medium

1. Open <https://www.saucedemo.com/inventory-item.html?id=99>. The page says "ITEM NOT FOUND".

- **Expected:** there is no "Add to cart" button.
- **Actual:** the button is there, and it raises the number on the cart.

### BUG-9: Checkout crashes with an unknown product in the cart

**Severity:** High

1. Add the product from BUG-8 to the cart.
2. Check out and fill in any customer information.

- **Expected:** the overview opens.
- **Actual:** the page is blank.

### BUG-10: Products of the long product list cannot be opened

**Severity:** Medium

1. Open <https://www.saucedemo.com/inventory-long.html>.
2. Click "Sauce Labs Fleece Jacket (M)".

- **Expected:** the page of that product opens.
- **Actual:** the page says "ITEM NOT FOUND".

### BUG-11: Login can be skipped with a cookie

**Severity:** Critical

1. Without logging in, set the cookie `session-username` to `standard_user` in the developer tools.
2. Open <https://www.saucedemo.com/inventory.html>.

- **Expected:** the login page opens.
- **Actual:** the product list opens, without any password.

### BUG-12: An unknown address shows a blank page

**Severity:** Low

1. Open <https://www.saucedemo.com/no-such-page.html>.

- **Expected:** an error page with a way back to the shop.
- **Actual:** a blank page.

### BUG-13: Links on the frames page do not work

**Severity:** Low

1. Open <https://www.saucedemo.com/frames/index.html> and click "iframe".

- **Expected:** the page with the iframe opens.
- **Actual:** a blank page. The link goes to `/iframe` instead of `/frames/iframe.html`.

### BUG-34: Side menu can open without becoming visible

**Severity:** Medium

The closed menu hides itself with a timer, half a second after a page opens. Opening the menu at that moment does not
cancel the timer. It is hard to do by hand, but it happens on slow computers and in fast automated tests.

1. Open the product list and click the menu button about half a second later.

- **Expected:** the menu appears.
- **Actual:** the menu is open but invisible.

### BUG-35: Placeholder text on the lazy load page is hard to read

**Severity:** Low

1. Open <https://www.saucedemo.com/dynamic-catalog-lazy-load.html> and look at the products that are still loading.

- **Expected:** a contrast of at least 4.5:1 between text and background (WCAG 1.4.3, level AA).
- **Actual:** the contrast is 4.12:1, light grey (`#767676`) on lighter grey (`#f4f4f4`).

### BUG-36: Pages have no main heading

**Severity:** Low

Screen reader users jump from heading to heading to find their way. This is a recommendation, not a WCAG rule.

1. Open the product list and look for an `<h1>` in the developer tools. The other pages of the shop have the same
   problem.

- **Expected:** the title of the page, such as "Products", is a level 1 heading.
- **Actual:** there is no level 1 heading.

### BUG-37: Dynamic catalog pages do not mark their main content

**Severity:** Low

Screen readers can jump to the main content of a page if it is marked. This is a recommendation, not a WCAG rule.

1. Open <https://www.saucedemo.com/dynamic-catalog-slider.html> and look for a `<main>` element or `role="main"` in the
   developer tools. The lazy load and spinner pages have the same problem.

- **Expected:** the content is marked, like on the product list.
- **Actual:** it is not.

### BUG-38: Slider dots are too small to tap

**Severity:** Low

1. Open <https://www.saucedemo.com/dynamic-catalog-slider.html> and look at the dots below the product.

- **Expected:** each dot is at least 24 by 24 pixels, or has that much space (WCAG 2.5.8, level AA).
- **Actual:** the dots are 10 by 10 pixels, with 10 pixels between them.

### BUG-39: Links are hard to read under the mouse

**Severity:** Medium

1. Open the menu and move the mouse over "All Items". The other menu links and the product names in the list have the
   same problem.

- **Expected:** a contrast of at least 4.5:1 between text and background (WCAG 1.4.3, level AA).
- **Actual:** the text turns light green (`#3ddc91`) on white, a contrast of 1.77:1.

## Bugs of `problem_user`

This account and the ones below have bugs planted on purpose for testers to find.

### BUG-14: All products show the same wrong image

**Severity:** Medium

1. Look at the product list.

- **Expected:** each product shows its own image.
- **Actual:** all 6 products show the same placeholder image.

### BUG-15: Sorting does nothing

**Severity:** Medium

1. Choose "Name (Z to A)" in the sort menu.

- **Expected:** the list starts with "Test.allTheThings() T-Shirt (Red)".
- **Actual:** the order does not change.

### BUG-16: Product link opens a different product

**Severity:** High

1. Click "Sauce Labs Backpack".

- **Expected:** the page of "Sauce Labs Backpack" opens.
- **Actual:** the page of "Sauce Labs Fleece Jacket" opens.

### BUG-17: Some products cannot be added to the cart

**Severity:** High

1. Click "Add to cart" for "Sauce Labs Bolt T-Shirt".

- **Expected:** the product is added.
- **Actual:** nothing happens.

### BUG-18: A product cannot be removed from the list

**Severity:** Medium

1. Add "Sauce Labs Backpack" and click "Remove".

- **Expected:** the product is removed.
- **Actual:** nothing happens.

### BUG-19: Last name cannot be entered at checkout

**Severity:** Critical

1. Add "Sauce Labs Backpack" and go to checkout.
2. Type a first name, then a last name.

- **Expected:** the last name appears in its own field.
- **Actual:** the field stays empty and the text replaces the first name, so the order cannot be completed.

### BUG-20: Item total is twice the price

**Severity:** High

1. Add "Sauce Labs Backpack" ($29.99).
2. Open <https://www.saucedemo.com/checkout-step-two.html>.

- **Expected:** "Item total: $29.99".
- **Actual:** "Item total: $59.98".

### BUG-21: A finished order does not empty the cart

**Severity:** Medium

1. Continue from BUG-20 and click "Finish".

- **Expected:** the cart is empty.
- **Actual:** the product is still in the cart.

### BUG-22: "About" leads to an error page

**Severity:** Low

1. Open the menu and look at the address of "About".

- **Expected:** <https://saucelabs.com/>.
- **Actual:** `https://saucelabs.com/error/404`.

## Bugs of `error_user`

### BUG-23: Sorting shows an error message

**Severity:** Medium

1. Choose "Name (Z to A)" in the sort menu.

- **Expected:** the list is sorted.
- **Actual:** a message says "Sorting is broken!" and the order does not change.

### BUG-24: Some products cannot be added to the cart

**Severity:** High

1. Click "Add to cart" for "Sauce Labs Fleece Jacket".

- **Expected:** the product is added.
- **Actual:** nothing happens.

### BUG-25: A product cannot be removed from the list

**Severity:** Medium

1. Add "Sauce Labs Onesie" and click "Remove".

- **Expected:** the product is removed.
- **Actual:** nothing happens.

### BUG-26: Product page has no description

**Severity:** Medium

1. Click "Sauce Labs Backpack".

- **Expected:** the page shows the same description as the list.
- **Actual:** the description is missing.

### BUG-27: Last name cannot be entered at checkout

**Severity:** High

1. Add "Sauce Labs Backpack" and go to checkout.
2. Type a last name.

- **Expected:** the text appears in the field.
- **Actual:** the field stays empty.

### BUG-28: An order cannot be finished

**Severity:** Critical

1. Add "Sauce Labs Backpack", check out and click "Finish".

- **Expected:** "Thank you for your order!".
- **Actual:** nothing happens.

## Bugs of `visual_user`

### BUG-29: First product shows the wrong image

**Severity:** Low

1. Look at "Sauce Labs Backpack" in the product list.

- **Expected:** a picture of the backpack.
- **Actual:** a placeholder image.

### BUG-30: Prices in the list are wrong

**Severity:** High

1. Look at the prices, then reload the page.

- **Expected:** the real prices, such as $29.99 for the backpack.
- **Actual:** random prices that change with every reload.

### BUG-31: Some product names are aligned to the right

**Severity:** Low

1. Look at the product names in the list.

- **Expected:** all names are aligned the same way.
- **Actual:** the third and fourth names are aligned to the right.

### BUG-32: "Checkout" button is in the wrong place

**Severity:** Low

1. Add a product and open the cart.

- **Expected:** "Checkout" is in the same row as "Continue Shopping".
- **Actual:** "Checkout" is in the top right corner.

## Bugs of `performance_glitch_user`

### BUG-33: Product list takes more than 5 seconds to open

**Severity:** Medium

1. Log in.

- **Expected:** the product list opens within 3 seconds.
- **Actual:** it takes more than 5 seconds.
