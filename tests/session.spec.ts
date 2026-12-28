import { products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

const loginRequired = (path: string) =>
  `Epic sadface: You can only access '${path}' when you are logged in.`;

const protectedPages = [
  '/inventory.html',
  '/inventory-item.html',
  '/inventory-long.html',
  '/cart.html',
  '/checkout-step-one.html',
  '/checkout-step-two.html',
  '/checkout-complete.html',
  '/dynamic-catalog-lazy-load.html',
  '/dynamic-catalog-spinner.html',
  '/dynamic-catalog-slider.html',
];

test.describe('Session', () => {
  for (const path of protectedPages) {
    test(`${path} needs a login`, async ({ loginPage, openAddress }) => {
      await openAddress(path);

      await expect(loginPage.error).toHaveText(loginRequired(path));
      await expect(loginPage.loginButton).toBeVisible();
    });
  }

  test('locked out user cannot get in through the address bar', async ({
    loginPage,
    openAddress,
  }) => {
    await loginPage.login(users.lockedOut, PASSWORD);
    await expect(loginPage.error).toContainText('locked out');

    await openAddress('/inventory.html');

    await expect(loginPage.error).toHaveText(loginRequired('/inventory.html'));
  });

  test('user stays logged in after a page reload', async ({ inventoryPage, openAddress }) => {
    await inventoryPage.sortBy('hilo');
    await openAddress('/inventory.html');

    // The sort order is back to the default, so this is a freshly loaded page.
    await expect(inventoryPage.activeSort).toHaveText('Name (A to Z)');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('logout ends the session', async ({ page, inventoryPage, header, loginPage }) => {
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(inventoryPage.items).toHaveCount(0);

    await page.goBack();

    await expect(loginPage.error).toHaveText(loginRequired('/inventory.html'));
  });

  test('session lasts 10 minutes', async ({ context, inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    const cookie = (await context.cookies()).find(({ name }) => name === 'session-username');

    const minutesLeft = ((cookie?.expires ?? 0) - Date.now() / 1000) / 60;
    expect(minutesLeft).toBeGreaterThan(9);
    expect(minutesLeft).toBeLessThanOrEqual(10.1);
  });

  test('expired session sends the user back to login', async ({
    context,
    inventoryPage,
    header,
    loginPage,
  }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    // The browser deletes the session cookie when it expires.
    await context.clearCookies({ name: 'session-username' });
    await header.openCart();

    await expect(loginPage.error).toHaveText(loginRequired('/cart.html'));
  });

  test('made-up session cookie is refused', async ({ page, loginPage, openAddress }) => {
    await page.evaluate(() => {
      document.cookie = 'session-username=not_a_real_user';
    });
    await openAddress('/inventory.html');

    await expect(loginPage.error).toHaveText(loginRequired('/inventory.html'));
  });

  test('new tab shares the login and the cart', async ({ context, inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack.name);

    const secondTab = await context.newPage();
    await secondTab.goto('/inventory.html', { waitUntil: 'commit' });

    await expect(secondTab.getByTestId('title')).toHaveText('Products');
    await expect(secondTab.getByTestId('shopping-cart-badge')).toHaveText('1');
  });
});
