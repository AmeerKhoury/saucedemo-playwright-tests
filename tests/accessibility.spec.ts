import { customer } from '../data/checkout';
import { allProducts, products } from '../data/products';
import { expect, test } from '../fixtures/test';
import { findWcagProblems } from '../utils/accessibility';

// Automatic checks against the WCAG rules, level A and AA. Known problems are in bugs-shop.spec.ts.
test.describe('Accessibility', () => {
  test('A11Y-01: login page', async ({ page, loginPage }) => {
    await expect(loginPage.loginButton).toBeVisible();

    expect(await findWcagProblems(page)).toEqual([]);
  });

  test('A11Y-02: login page with an error', async ({ page, loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.error).toBeVisible();

    expect(await findWcagProblems(page)).toEqual([]);
  });

  const { backpack, bikeLight } = products;
  const pages = [
    { path: '/inventory.html', title: 'Products', product: backpack },
    { path: '/inventory-long.html', title: 'Products', product: backpack },
    { path: '/cart.html', title: 'Your Cart', product: backpack },
    {
      path: '/dynamic-catalog-lazy-load.html',
      title: 'Dynamic Catalog - Lazy Load',
      product: bikeLight,
      knownBugs: ['color-contrast'], // BUG-35
    },
    {
      path: '/dynamic-catalog-spinner.html',
      title: 'Dynamic Catalog - Spinner',
      product: bikeLight,
    },
    {
      path: '/dynamic-catalog-slider.html',
      title: 'Dynamic Catalog - Slider',
      product: bikeLight,
      knownBugs: ['target-size'], // BUG-38
    },
  ];
  for (const { path, title, product, knownBugs } of pages) {
    test(`A11Y-03: ${path}`, async ({ page, inventoryPage, header, openAddress }) => {
      await inventoryPage.addToCart(backpack.name);
      await openAddress(path);
      await expect(header.title).toHaveText(title);
      await expect(page.getByText(product.name).first()).toBeVisible();

      expect(await findWcagProblems(page, knownBugs)).toEqual([]);
    });
  }

  test('A11Y-04: product page', async ({ page, inventoryPage, productPage }) => {
    await inventoryPage.openProduct(backpack.name);
    await expect(productPage.name).toHaveText(backpack.name);

    expect(await findWcagProblems(page)).toEqual([]);
  });

  test('A11Y-05: open side menu', async ({ page, inventoryPage, header }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await header.openDynamicCatalogMenu();
    await expect(header.dynamicCatalogPageLink('Slider')).toBeInViewport();
    // A link under the mouse gets a different colour (BUG-39), so move the mouse away.
    await page.mouse.move(640, 600);

    expect(await findWcagProblems(page)).toEqual([]);
  });

  test('A11Y-06: every checkout step', async ({
    page,
    inventoryPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await expect(header.title).toHaveText('Checkout: Your Information');
    expect(await findWcagProblems(page)).toEqual([]);

    await checkoutPage.submitInformation({ ...customer, postalCode: '' });
    await expect(checkoutPage.error).toBeVisible();
    expect(await findWcagProblems(page)).toEqual([]);

    await checkoutPage.submitInformation(customer);
    await expect(header.title).toHaveText('Checkout: Overview');
    expect(await findWcagProblems(page)).toEqual([]);

    await checkoutPage.finish();
    await expect(header.title).toHaveText('Checkout: Complete!');
    expect(await findWcagProblems(page)).toEqual([]);
  });
});
