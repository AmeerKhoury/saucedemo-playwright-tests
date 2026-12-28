import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

test.describe('Login', () => {
  test(
    'standard user reaches the product list',
    { tag: '@smoke' },
    async ({ page, loginPage, header }) => {
      await loginPage.login(users.standard, PASSWORD);

      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(header.title).toHaveText('Products');
    },
  );

  test('slow user still gets in', async ({ page, loginPage }) => {
    await loginPage.login(users.performanceGlitch, PASSWORD);

    // This account freezes the page for several seconds on purpose.
    await expect(page).toHaveURL(/\/inventory\.html$/, { timeout: 20_000 });
  });

  const rejected = [
    {
      title: 'locked out user',
      username: users.lockedOut,
      password: PASSWORD,
      error: 'Epic sadface: Sorry, this user has been locked out.',
    },
    {
      title: 'wrong password',
      username: users.standard,
      password: 'wrong_password',
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      title: 'unknown user',
      username: 'nobody',
      password: PASSWORD,
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      title: 'username in the wrong case',
      username: users.standard.toUpperCase(),
      password: PASSWORD,
      error: 'Epic sadface: Username and password do not match any user in this service',
    },
    {
      title: 'missing username',
      username: '',
      password: PASSWORD,
      error: 'Epic sadface: Username is required',
    },
    {
      title: 'missing password',
      username: users.standard,
      password: '',
      error: 'Epic sadface: Password is required',
    },
  ];

  for (const { title, username, password, error } of rejected) {
    test(`rejects ${title}`, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.error).toHaveText(error);
      await expect(page).toHaveURL('/');
    });
  }

  test('error message can be dismissed', async ({ loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.error).toBeVisible();

    await loginPage.dismissErrorButton.click();

    await expect(loginPage.error).toBeHidden();
  });
});

test.describe('Session', () => {
  for (const path of ['/inventory.html', '/cart.html', '/checkout-step-one.html']) {
    test(`${path} is not accessible without login`, async ({ page, loginPage }) => {
      // Navigate inside the app: the server answers deep links with a 404 page.
      await page.evaluate((target) => {
        window.history.pushState({}, '', target);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }, path);

      await expect(loginPage.error).toHaveText(
        `Epic sadface: You can only access '${path}' when you are logged in.`,
      );
    });
  }

  test('logout ends the session', async ({ page, inventoryPage, header, loginPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await header.logout();
    await expect(loginPage.loginButton).toBeVisible();

    await page.goBack();

    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
