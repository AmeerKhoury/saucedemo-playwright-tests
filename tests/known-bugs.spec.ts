import { customer } from '../data/checkout';
import { products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';
import { InventoryPage } from '../pages/inventory.page';

/**
 * saucedemo.com ships a "problem_user" account with bugs planted on purpose.
 * Each test describes the CORRECT behaviour and is marked with test.fail(), so the
 * run stays green while the bug exists and turns red as soon as the bug is fixed.
 * See BUGS.md for the matching bug reports.
 */
test.describe('Known bugs (problem_user)', () => {
  test.beforeEach(async ({ page, loginPage }) => {
    await loginPage.login(users.problem, PASSWORD);
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  test('BUG-1: each product has its own image', async ({ page }) => {
    const { images } = new InventoryPage(page);
    await expect(images).toHaveCount(6);
    const sources = await images.evaluateAll((all) => all.map((img) => img.getAttribute('src')));

    test.fail();
    expect(new Set(sources).size).toBe(6);
  });

  test('BUG-2: sorting changes the order', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await expect(inventory.names.first()).toHaveText(products.backpack.name);
    await inventory.sortBy('za');

    test.fail();
    await expect(inventory.names.first()).toHaveText(products.redShirt.name);
  });

  test('BUG-3: product link opens the product that was clicked', async ({ page, productPage }) => {
    await new InventoryPage(page).openProduct(products.backpack.name);
    await expect(productPage.backButton).toBeVisible();

    test.fail();
    await expect(productPage.name).toHaveText(products.backpack.name);
  });

  test('BUG-4: last name can be typed at checkout', async ({
    page,
    header,
    cartPage,
    checkoutPage,
  }) => {
    await new InventoryPage(page).addToCart(products.backpack.name);
    await header.openCart();
    await cartPage.checkoutButton.click();
    await checkoutPage.lastName.fill(customer.lastName);

    test.fail();
    await expect(checkoutPage.lastName).toHaveValue(customer.lastName);
  });
});
