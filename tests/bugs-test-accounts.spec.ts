import { customer, expectedTotals } from '../data/checkout';
import { formatPrice, products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

/**
 * The site has accounts with bugs planted on purpose for testers to find.
 * How these tests work is explained in bugs-shop.spec.ts. BUGS.md has the bug reports.
 */
const { backpack, bikeLight, boltShirt, fleeceJacket, onesie, redShirt } = products;

test.describe('Bugs of problem_user', () => {
  test.use({ user: users.problem });

  test('BUG-14: each product has its own image', async ({ inventoryPage }) => {
    await expect(inventoryPage.images).toHaveCount(6);
    const sources = await inventoryPage.images.evaluateAll((images) =>
      images.map((image) => image.getAttribute('src')),
    );

    test.fail();
    expect(new Set(sources).size).toBe(6);
  });

  test('BUG-15: sorting changes the order', async ({ inventoryPage }) => {
    await expect(inventoryPage.names.first()).toHaveText(backpack.name);
    await inventoryPage.sortBy('za');

    test.fail();
    await expect(inventoryPage.names.first()).toHaveText(redShirt.name);
  });

  test('BUG-16: product link opens the product that was clicked', async ({
    inventoryPage,
    productPage,
  }) => {
    await inventoryPage.openProduct(backpack.name);
    await expect(productPage.backButton).toBeVisible();

    test.fail();
    await expect(productPage.name).toHaveText(backpack.name);
  });

  test('BUG-17: every product can be added to the cart', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(header.cartBadge).toHaveText('1');
    await inventoryPage.addToCart(boltShirt.name);

    test.fail();
    await expect(header.cartBadge).toHaveText('2');
  });

  test('BUG-18: a product can be removed from the list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(header.cartBadge).toHaveText('1');
    await inventoryPage.removeFromCart(backpack.name);

    test.fail();
    await expect(header.cartBadge).toBeHidden();
  });

  test('BUG-19: last name can be typed at checkout', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await header.waitUntilReady();
    await checkoutPage.lastName.fill(customer.lastName);

    test.fail();
    await expect(checkoutPage.lastName).toHaveValue(customer.lastName);
  });

  test('BUG-20: item total is the sum of the prices', async ({
    inventoryPage,
    checkoutPage,
    openAddress,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    // BUG-19 blocks the normal way to this page.
    await openAddress('/checkout-step-two.html');
    await expect(checkoutPage.itemPrices).toHaveText([formatPrice(backpack.price)]);

    test.fail();
    await expect(checkoutPage.subtotal).toHaveText(
      `Item total: ${expectedTotals([backpack]).subtotal}`,
    );
  });

  test('BUG-21: a finished order empties the cart', async ({
    inventoryPage,
    header,
    checkoutPage,
    openAddress,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await openAddress('/checkout-step-two.html');
    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');

    test.fail();
    await expect(header.cartBadge).toBeHidden();
  });

  test('BUG-22: "About" links to the Sauce Labs home page', async ({ inventoryPage, header }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await header.openMenu();
    await expect(header.aboutLink).toHaveAttribute('href', /saucelabs\.com/);

    test.fail();
    await expect(header.aboutLink).toHaveAttribute('href', 'https://saucelabs.com/');
  });
});

test.describe('Bugs of error_user', () => {
  test.use({ user: users.error });

  test('BUG-23: sorting works without an error message', async ({ page, inventoryPage }) => {
    const messages: string[] = [];
    page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      await dialog.accept();
    });
    await expect(inventoryPage.names.first()).toHaveText(backpack.name);
    await inventoryPage.sortBy('za');

    test.fail();
    expect(messages).toEqual([]);
    await expect(inventoryPage.names.first()).toHaveText(redShirt.name);
  });

  test('BUG-24: every product can be added to the cart', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(bikeLight.name);
    await expect(header.cartBadge).toHaveText('1');
    await inventoryPage.addToCart(fleeceJacket.name);

    test.fail();
    await expect(header.cartBadge).toHaveText('2');
  });

  test('BUG-25: a product can be removed from the list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(onesie.name);
    await expect(header.cartBadge).toHaveText('1');
    await inventoryPage.removeFromCart(onesie.name);

    test.fail();
    await expect(header.cartBadge).toBeHidden();
  });

  test('BUG-26: product page shows the description', async ({ inventoryPage, productPage }) => {
    const description = await inventoryPage
      .item(backpack.name)
      .getByTestId('inventory-item-desc')
      .innerText();
    await inventoryPage.openProduct(backpack.name);
    await expect(productPage.name).toHaveText(backpack.name);

    test.fail();
    await expect(productPage.description).toHaveText(description);
  });

  test('BUG-27: last name can be typed at checkout', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await header.waitUntilReady();
    await checkoutPage.lastName.fill(customer.lastName);

    test.fail();
    await expect(checkoutPage.lastName).toHaveValue(customer.lastName);
  });

  test('BUG-28: an order can be finished', async ({
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await checkoutPage.submitInformation(customer);
    await expect(header.title).toHaveText('Checkout: Overview');
    await checkoutPage.finishButton.click();

    test.fail();
    await expect(checkoutPage.completeHeader).toBeVisible();
  });
});

test.describe('Bugs of visual_user', () => {
  test.use({ user: users.visual });

  test('BUG-29: first product shows its own image', async ({ inventoryPage }) => {
    const image = inventoryPage.item(backpack.name).getByRole('img');
    await expect(image).toHaveAttribute('src', /\.jpg$/);

    test.fail();
    await expect(image).toHaveAttribute('src', /sauce-backpack/);
  });

  test('BUG-30: list shows the right prices', async ({ inventoryPage }) => {
    await expect(inventoryPage.prices).toHaveCount(6);

    test.fail();
    await expect(inventoryPage.prices).toHaveText(
      [backpack, bikeLight, boltShirt, fleeceJacket, onesie, redShirt].map(({ price }) =>
        formatPrice(price),
      ),
    );
  });

  test('BUG-31: all product names are aligned the same way', async ({ inventoryPage }) => {
    await expect(inventoryPage.names).toHaveCount(6);
    const alignments = await inventoryPage.names.evaluateAll((names) =>
      names.map((name) => getComputedStyle(name).textAlign),
    );

    test.fail();
    expect(new Set(alignments).size).toBe(1);
  });

  test('BUG-32: "Checkout" is next to "Continue Shopping"', async ({
    inventoryPage,
    header,
    cartPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    const checkout = await cartPage.checkoutButton.boundingBox();
    const continueShopping = await cartPage.continueShoppingButton.boundingBox();
    expect(checkout).not.toBeNull();
    expect(continueShopping).not.toBeNull();

    test.fail();
    expect(Math.abs(checkout!.y - continueShopping!.y)).toBeLessThan(5);
  });
});

test.describe('Bugs of performance_glitch_user', () => {
  test('BUG-33: product list opens within 3 seconds', async ({ loginPage, header }) => {
    await loginPage.username.fill(users.performanceGlitch);
    await loginPage.password.fill(PASSWORD);
    const start = Date.now();
    await loginPage.loginButton.click();
    await expect(header.title).toHaveText('Products', { timeout: 25_000 });
    const seconds = (Date.now() - start) / 1000;

    test.fail();
    expect(seconds).toBeLessThan(3);
  });
});
