import { customer, expectedTotals } from '../data/checkout';
import { allProducts, products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';
import { findProblemsWithRule } from '../utils/accessibility';

// Bugs that happen with the normal account. The bug reports are in BUGS.md.
//
// Each test checks the correct behaviour, so it fails as long as the bug is there. test.fail() tells
// Playwright to expect that. When the bug gets fixed, the test is reported as "expected to fail, but
// passed" and test.fail() can be removed.
test.describe('Bugs in the shop', () => {
  test('BUG-1: item total is rounded to cents', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    const order = [products.bikeLight, products.fleeceJacket];
    for (const { name } of order) {
      await inventoryPage.addToCart(name);
    }
    await header.openCart();
    await cartPage.checkoutButton.click();
    await checkoutPage.submitInformation(customer);
    await expect(checkoutPage.subtotal).toContainText('Item total: $59.98');

    test.fail();
    await expect(checkoutPage.subtotal).toHaveText(`Item total: ${expectedTotals(order).subtotal}`);
  });

  test('BUG-2: an empty cart cannot be ordered', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await header.openCart();
    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(0);
    await cartPage.checkoutButton.click();
    await checkoutPage.submitInformation(customer);
    await expect(checkoutPage.total).toHaveText('Total: $0.00');
    await checkoutPage.finish();
    await expect(header.title).toHaveText('Checkout: Complete!');

    test.fail();
    await expect(checkoutPage.completeHeader).toBeHidden();
  });

  test('BUG-3: "Reset App State" also resets the product buttons', async ({
    inventoryPage,
    header,
  }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await header.resetAppState();
    await expect(header.cartBadge).toBeHidden();

    test.fail();
    await expect(inventoryPage.addButton(products.backpack.name)).toBeVisible();
  });

  test('BUG-4: a customer does not see the cart of the previous one', async ({
    inventoryPage,
    header,
    loginPage,
  }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await header.logout();
    await loginPage.login(users.visual, PASSWORD);
    await expect(header.title).toHaveText('Products');

    test.fail();
    await expect(header.cartBadge).toBeHidden();
  });

  test('BUG-5: a name of only spaces is refused at checkout', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await checkoutPage.submitInformation({ firstName: ' ', lastName: ' ', postalCode: ' ' });
    await expect(header.title).toHaveText(/^Checkout: /);

    test.fail();
    await expect(checkoutPage.error).toBeVisible();
  });

  test('BUG-6: order confirmation needs an order', async ({
    inventoryPage,
    header,
    checkoutPage,
    openAddress,
  }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await openAddress('/checkout-complete.html');
    // The product is still in the cart, so nothing was ordered.
    await expect(header.cartBadge).toHaveText('1');

    test.fail();
    await expect(checkoutPage.completeHeader).toBeHidden();
  });

  test('BUG-7: overview cannot be opened without customer information', async ({
    inventoryPage,
    header,
    checkoutPage,
    openAddress,
  }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await openAddress('/checkout-step-two.html');
    await expect(header.cartBadge).toHaveText('1');

    test.fail();
    await expect(checkoutPage.finishButton).toBeHidden();
  });

  test('BUG-8: a product that does not exist cannot be added to the cart', async ({
    inventoryPage,
    productPage,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/inventory-item.html?id=99');
    await expect(productPage.name).toHaveText('ITEM NOT FOUND');

    test.fail();
    await expect(productPage.addButton).toBeHidden();
  });

  test('BUG-9: checkout survives an unknown product in the cart', async ({
    inventoryPage,
    productPage,
    header,
    checkoutPage,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/inventory-item.html?id=99');
    await productPage.addButton.click();
    await expect(header.cartBadge).toHaveText('1');
    await header.openCart();
    await expect(header.title).toHaveText('Your Cart');
    await openAddress('/checkout-step-one.html');
    await checkoutPage.submitInformation(customer);
    // The form is gone, so the next step was opened.
    await expect(checkoutPage.firstName).toBeHidden();

    test.fail();
    await expect(header.title).toHaveText('Checkout: Overview');
  });

  test('BUG-10: products of the long list can be opened', async ({
    inventoryPage,
    productPage,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/inventory-long.html');
    await expect(inventoryPage.items).toHaveCount(22);
    await inventoryPage.openProduct('Sauce Labs Fleece Jacket (M)');
    await expect(productPage.backButton).toBeVisible();

    test.fail();
    await expect(productPage.name).toHaveText('Sauce Labs Fleece Jacket (M)');
  });

  test('BUG-11: a cookie with a username is not enough to log in', async ({
    page,
    loginPage,
    header,
    openAddress,
  }) => {
    await expect(loginPage.loginButton).toBeVisible();
    await page.evaluate((username) => {
      document.cookie = `session-username=${username}`;
    }, users.standard);
    await openAddress('/inventory.html');
    await expect(loginPage.loginButton.or(header.title)).toBeVisible();

    test.fail();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('BUG-12: an unknown address shows an error page', async ({ page, openAddress }) => {
    await openAddress('/no-such-page.html');
    await expect(page).toHaveTitle('Swag Labs');

    test.fail();
    await expect(page.locator('body')).toHaveText(/\w/);
  });

  test('BUG-13: links on the frames page work', async ({ page }) => {
    await page.goto('/frames/index.html');
    await page.locator('#iframe').click();
    await expect(page).not.toHaveTitle('Visual test page');

    test.fail();
    await expect(page.locator('iframe[name="contentFrame"]')).toBeVisible();
  });

  test('BUG-34: side menu opens at any moment', async ({
    page,
    inventoryPage,
    header,
    openAddress,
  }) => {
    // The menu hides itself after 500 ms. Stop the clock to click just before that.
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1_000);
    await openAddress('/inventory.html');
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await page.clock.runFor(499);
    await header.openMenuButton.click();
    await page.clock.runFor(1_000);
    await expect(header.menu).toHaveAttribute('aria-hidden', 'false');

    test.fail();
    await expect(header.logoutLink).toBeVisible();
  });

  test('BUG-35: text of the lazy load placeholders is easy to read', async ({
    page,
    inventoryPage,
    header,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/dynamic-catalog-lazy-load.html');
    await expect(header.title).toHaveText('Dynamic Catalog - Lazy Load');
    await expect(page.getByTestId(/^lazy-load-item-\d+-placeholder$/).first()).toBeVisible();
    const problems = await findProblemsWithRule(page, 'color-contrast');

    test.fail();
    expect(problems).toEqual([]);
  });

  test('BUG-36: page has a main heading', async ({ page, inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    const problems = await findProblemsWithRule(page, 'page-has-heading-one');

    test.fail();
    expect(problems).toEqual([]);
  });

  test('BUG-37: dynamic catalog pages mark their main content', async ({
    page,
    inventoryPage,
    header,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/dynamic-catalog-slider.html');
    await expect(header.title).toHaveText('Dynamic Catalog - Slider');
    const problems = await findProblemsWithRule(page, 'landmark-one-main');

    test.fail();
    expect(problems).toEqual([]);
  });

  test('BUG-38: slider dots are big enough to tap', async ({
    page,
    inventoryPage,
    header,
    openAddress,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/dynamic-catalog-slider.html');
    await expect(header.title).toHaveText('Dynamic Catalog - Slider');
    const problems = await findProblemsWithRule(page, 'target-size');

    test.fail();
    expect(problems).toEqual([]);
  });

  test('BUG-39: menu links are easy to read under the mouse', async ({
    page,
    inventoryPage,
    header,
  }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await header.openMenu();
    await header.allItemsLink.hover();
    const problems = await findProblemsWithRule(page, 'color-contrast');

    test.fail();
    expect(problems).toEqual([]);
  });
});
