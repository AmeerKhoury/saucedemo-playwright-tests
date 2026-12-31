# Test cases

Each test case has an id, and the automated test has the same id in its name. To run one test case:

```bash
npx playwright test -g "CART-06"
```

Some cases run several times with different data. The **Tests** column says how often.

| Area            | File                                                        |   Cases |   Tests |
| --------------- | ----------------------------------------------------------- | ------: | ------: |
| Login           | [login.spec.ts](../tests/login.spec.ts)                     |       9 |      25 |
| Session         | [session.spec.ts](../tests/session.spec.ts)                 |       8 |      17 |
| Products        | [inventory.spec.ts](../tests/inventory.spec.ts)             |      14 |      25 |
| Cart            | [cart.spec.ts](../tests/cart.spec.ts)                       |      12 |      12 |
| Checkout        | [checkout.spec.ts](../tests/checkout.spec.ts)               |      10 |      19 |
| Navigation      | [navigation.spec.ts](../tests/navigation.spec.ts)           |       6 |       8 |
| Dynamic catalog | [dynamic-catalog.spec.ts](../tests/dynamic-catalog.spec.ts) |       4 |       6 |
| Practice pages  | [practice-pages.spec.ts](../tests/practice-pages.spec.ts)   |       8 |       8 |
| Accessibility   | [accessibility.spec.ts](../tests/accessibility.spec.ts)     |       6 |      11 |
| Known bugs      | [BUGS.md](../BUGS.md)                                       |      39 |      39 |
| **Total**       |                                                             | **116** | **170** |

In three desktop browsers that is 510 tests. The 4 cases marked **smoke** also run on a phone-sized screen: 514.

## Login

Start: the login page is open. The password is `secret_sauce`.

| Id                 | Priority | Steps                                                        | Expected result                                                           | Tests |
| ------------------ | -------- | ------------------------------------------------------------ | ------------------------------------------------------------------------- | ----: |
| LOGIN-01 **smoke** | High     | Log in as `standard_user`                                    | The product list opens                                                    |     1 |
| LOGIN-02           | Medium   | Log in as `problem_user`, `error_user` and `visual_user`     | The product list opens                                                    |     3 |
| LOGIN-03           | Low      | Log in as `performance_glitch_user`                          | The product list opens within 25 seconds                                  |     1 |
| LOGIN-04           | Medium   | Type the username, press Tab, type the password, press Enter | Tab moves to the password field, and the product list opens               |     1 |
| LOGIN-05           | High     | Look at the password field                                   | It is a password field, so the text is hidden                             |     1 |
| LOGIN-06           | Low      | Look at the login page                                       | It lists all 6 accounts                                                   |     1 |
| LOGIN-07           | High     | Log in with each row of the table below                      | The error is shown, both fields are marked, and the login page stays open |    15 |
| LOGIN-08           | Low      | Log in with empty fields, then close the error               | The error and the marks are gone                                          |     1 |
| LOGIN-09           | Medium   | Log in with a wrong password, then type the right one        | The username is still there, and the product list opens                   |     1 |

Data for LOGIN-07:

| Username                              | Password                       | Error                                                       |
| ------------------------------------- | ------------------------------ | ----------------------------------------------------------- |
| `locked_out_user`                     | correct                        | Sorry, this user has been locked out.                       |
| `standard_user`                       | `wrong`                        | Username and password do not match any user in this service |
| `locked_out_user`                     | `wrong`                        | Username and password do not match any user in this service |
| `nobody`                              | correct                        | Username and password do not match any user in this service |
| `STANDARD_USER`                       | correct                        | Username and password do not match any user in this service |
| `standard_user`                       | `SECRET_SAUCE`                 | Username and password do not match any user in this service |
| `standard_user` with spaces around it | correct                        | Username and password do not match any user in this service |
| `standard_user`                       | correct, with a space after it | Username and password do not match any user in this service |
| only spaces                           | correct                        | Username and password do not match any user in this service |
| `' OR '1'='1' --`                     | `' OR '1'='1' --`              | Username and password do not match any user in this service |
| `<script>alert(1)</script>`           | correct                        | Username and password do not match any user in this service |
| 5,000 letters                         | correct                        | Username and password do not match any user in this service |
| empty                                 | correct                        | Username is required                                        |
| `standard_user`                       | empty                          | Password is required                                        |
| empty                                 | empty                          | Username is required                                        |

## Session

Start: logged in as `standard_user`, except for SESSION-01, SESSION-02 and SESSION-07, which start on the login page.

| Id         | Priority | Steps                                                                             | Expected result                                             | Tests |
| ---------- | -------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----: |
| SESSION-01 | High     | Without logging in, open the address of each of the 10 pages that need a login    | The login page opens and says that a login is needed        |    10 |
| SESSION-02 | High     | Try to log in as `locked_out_user`, then open `/inventory.html`                   | The login page says that a login is needed                  |     1 |
| SESSION-03 | Medium   | Load the product list again                                                       | The user is still logged in                                 |     1 |
| SESSION-04 | High     | Log out, then use browser "back"                                                  | The login page says that a login is needed                  |     1 |
| SESSION-05 | Medium   | Look at when the session cookie expires                                           | About 10 minutes after the login                            |     1 |
| SESSION-06 | High     | Delete the session cookie, then open the cart                                     | The login page says that a login is needed                  |     1 |
| SESSION-07 | High     | Set the session cookie to a user that does not exist, then open `/inventory.html` | The login page says that a login is needed                  |     1 |
| SESSION-08 | Low      | Add a product, then open the shop in a second tab                                 | The second tab is logged in and shows 1 product in the cart |     1 |

## Products

Start: logged in as `standard_user`, on the product list.

| Id                   | Priority | Steps                                                                            | Expected result                                                                  | Tests |
| -------------------- | -------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----: |
| PRODUCT-01 **smoke** | High     | Look at the product list                                                         | 6 products, each with the right price, a description and an "Add to cart" button |     1 |
| PRODUCT-02           | Medium   | Look at the images                                                               | Each product shows its own image, and the image loads                            |     1 |
| PRODUCT-03           | Low      | Look at the sort menu                                                            | It has 4 options, and the list is sorted by name, A to Z                         |     1 |
| PRODUCT-04           | Medium   | Sort by name, Z to A and A to Z                                                  | The names are in the right order                                                 |     2 |
| PRODUCT-05           | Medium   | Sort by price, low to high and high to low                                       | The prices are in the right order                                                |     2 |
| PRODUCT-06           | High     | Sort by price, high to low                                                       | Every product still has its own price                                            |     1 |
| PRODUCT-07           | Medium   | Add a product, then sort the list                                                | The product is still in the cart, and only its button says "Remove"              |     1 |
| PRODUCT-08           | High     | Open each product                                                                | Name, price, description and image are the same as in the list                   |     6 |
| PRODUCT-09           | Low      | Click a product's image                                                          | The page of that product opens                                                   |     1 |
| PRODUCT-10           | High     | On a product page, add the product and remove it again                           | The cart shows 1 product, then none                                              |     1 |
| PRODUCT-11           | Medium   | Add a product in the list, then open its page                                    | The page shows "Remove" instead of "Add to cart"                                 |     1 |
| PRODUCT-12           | Low      | On a product page, click "Back to products"                                      | The product list opens                                                           |     1 |
| PRODUCT-13           | Medium   | Open `/inventory-item.html?id=4`                                                 | The page of "Sauce Labs Backpack" opens                                          |     1 |
| PRODUCT-14           | Low      | Open `/inventory-item.html` with the id `6`, `-1`, `abc`, an empty id, and no id | The page says "ITEM NOT FOUND"                                                   |     5 |

## Cart

Start: logged in as `standard_user`, with an empty cart.

| Id                | Priority | Steps                                                                               | Expected result                                                                    | Tests |
| ----------------- | -------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----: |
| CART-01           | Medium   | Open the cart                                                                       | The cart is empty and the cart icon has no number                                  |     1 |
| CART-02 **smoke** | High     | Add 2 products and open the cart                                                    | Both are there with the right name, price and quantity 1. The icon shows 1, then 2 |     1 |
| CART-03           | Medium   | Add all 6 products and open the cart                                                | All 6 are there                                                                    |     1 |
| CART-04           | High     | Add a product, then click "Remove" in the list                                      | The button says "Add to cart" again and the cart icon has no number                |     1 |
| CART-05           | Low      | Add, remove and add the same product                                                | The cart holds it once                                                             |     1 |
| CART-06           | High     | Add 3 products, remove the second one in the cart, leave the cart and open it again | The other 2 are still there                                                        |     1 |
| CART-07           | Medium   | Add 1 product and remove it in the cart                                             | The cart is empty, and the list shows "Add to cart" for it                         |     1 |
| CART-08           | Low      | Click a product's name in the cart                                                  | The page of that product opens                                                     |     1 |
| CART-09           | High     | Add a product, open the cart, click "Continue Shopping"                             | The product is still in the cart                                                   |     1 |
| CART-10           | High     | Add a product, then load the cart page from its address                             | The product is still in the cart                                                   |     1 |
| CART-11           | Medium   | Add a product, log out and log in again                                             | The product is still in the cart                                                   |     1 |
| CART-12           | Low      | Add a product, then click "Reset App State" in the menu                             | The cart is empty                                                                  |     1 |

## Checkout

Start: logged in as `standard_user`, with "Sauce Labs Backpack" and "Sauce Labs Bike Light" in the cart, on the
customer information page. CHECKOUT-10 starts with an empty cart.

| Id                    | Priority | Steps                                                                                                       | Expected result                                                                    | Tests |
| --------------------- | -------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----: |
| CHECKOUT-01 **smoke** | High     | Fill in the information, click "Finish", then "Back Home"                                                   | "Thank you for your order!" appears, and the cart is empty                         |     1 |
| CHECKOUT-02           | High     | Fill in the information and look at the overview                                                            | Products, payment, shipping, item total, 8% tax and total are right                |     1 |
| CHECKOUT-03           | Medium   | Finish the order and download the receipt                                                                   | A PDF with the right customer, products, prices, tax and total                     |     1 |
| CHECKOUT-04           | High     | Leave out the first name, the last name, the postal code, then all three                                    | The error names the missing field. With all three missing, it names the first name |     4 |
| CHECKOUT-05           | Medium   | Leave out the postal code, close the error, fill it in                                                      | The error goes away and the overview opens                                         |     1 |
| CHECKOUT-06           | Medium   | Use an Arabic name, a name with an apostrophe and a hyphen, a British postcode, and a name of 1,000 letters | The overview opens                                                                 |     4 |
| CHECKOUT-07           | Medium   | Click "Cancel" on the information page                                                                      | The cart opens with both products                                                  |     1 |
| CHECKOUT-08           | Medium   | Click "Cancel" on the overview                                                                              | The product list opens, and both products are still in the cart                    |     1 |
| CHECKOUT-09           | Low      | Use browser "back" on the overview                                                                          | The information page opens, and both products are still in the cart                |     1 |
| CHECKOUT-10           | High     | Order the cheapest product, the most expensive one, two with the same price, and all 6                      | Item total, tax and total are right                                                |     4 |

## Navigation

Start: logged in as `standard_user`, on the product list.

| Id     | Priority | Steps                                                    | Expected result                                   | Tests |
| ------ | -------- | -------------------------------------------------------- | ------------------------------------------------- | ----: |
| NAV-01 | Medium   | Open and close the side menu                             | It appears and disappears                         |     1 |
| NAV-02 | Medium   | In the cart, click "All Items" in the menu               | The product list opens                            |     1 |
| NAV-03 | Low      | Look at "About" in the menu                              | It links to <https://saucelabs.com/>              |     1 |
| NAV-04 | Low      | Click "Dynamic Catalog" in the menu twice                | It shows 3 pages, then hides them                 |     1 |
| NAV-05 | Low      | Look at the X, Facebook and LinkedIn links in the footer | Each has the right address and opens in a new tab |     3 |
| NAV-06 | Low      | Look at the footer                                       | It shows the current year                         |     1 |

## Dynamic catalog

Start: logged in as `standard_user`, on the product list.

| Id         | Priority | Steps                                                                    | Expected result                                                     | Tests |
| ---------- | -------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------- | ----: |
| CATALOG-01 | Low      | Open "Lazy Load", "Spinner" and "Slider" from the menu                   | The right page opens                                                |     3 |
| CATALOG-02 | Low      | Scroll down on the "Lazy Load" page                                      | More products appear                                                |     1 |
| CATALOG-03 | Low      | Open the "Spinner" page and wait 3 seconds                               | The spinner is replaced by the 6 products                           |     1 |
| CATALOG-04 | Low      | On the "Slider" page, wait 2 seconds, click the last dot, wait 2 seconds | It shows the second product, the last one, then the first one again |     1 |

## Practice pages

Start: no login needed.

| Id          | Priority | Steps                                               | Expected result                                                      | Tests |
| ----------- | -------- | --------------------------------------------------- | -------------------------------------------------------------------- | ----: |
| PRACTICE-01 | Low      | Open `/frames/frame.html`                           | The header, menu and main frames show their headings                 |     1 |
| PRACTICE-02 | Low      | Open `/frames/iframe.html`                          | The header, menu and main iframes show their headings                |     1 |
| PRACTICE-03 | Low      | Open the shadow DOM example                         | The style of the page does not change the card inside the shadow DOM |     1 |
| PRACTICE-04 | Low      | Open the example with a closed shadow root          | Scripts on the page cannot reach its content                         |     1 |
| PRACTICE-05 | Low      | Open the nested shadow DOM example                  | The outer and the inner text are there                               |     1 |
| PRACTICE-06 | Low      | Open the example with an iframe inside a shadow DOM | The button in the iframe is there                                    |     1 |
| PRACTICE-07 | Low      | Open the example with a shadow DOM inside an iframe | The button in the shadow DOM is there                                |     1 |
| PRACTICE-08 | Low      | Open the example that is nested six levels deep     | The button on the deepest level is there                             |     1 |

## Accessibility

Start: logged in as `standard_user`, except for A11Y-01 and A11Y-02, which start on the login page.

Expected result for all of them: axe finds no broken WCAG rule of level A or AA. Two pages have a known bug, so one rule
is left out there: contrast on the lazy load page (BUG-35) and size of touch targets on the slider page (BUG-38).

| Id      | Priority | Steps                                                                                                  | Tests |
| ------- | -------- | ------------------------------------------------------------------------------------------------------ | ----: |
| A11Y-01 | Medium   | Scan the login page                                                                                    |     1 |
| A11Y-02 | Medium   | Log in with empty fields and scan the page with the error                                              |     1 |
| A11Y-03 | Medium   | Scan the product list, the long product list, the cart with a product, and the 3 dynamic catalog pages |     6 |
| A11Y-04 | Medium   | Scan a product page                                                                                    |     1 |
| A11Y-05 | Medium   | Open the side menu with the "Dynamic Catalog" links and scan the page                                  |     1 |
| A11Y-06 | High     | Scan the customer information, the same page with an error, the overview and the confirmation          |     1 |

## Known bugs

BUG-1 to BUG-39 have their steps, expected and actual results in [BUGS.md](../BUGS.md). The tests are in
[bugs-shop.spec.ts](../tests/bugs-shop.spec.ts) and
[bugs-test-accounts.spec.ts](../tests/bugs-test-accounts.spec.ts).
