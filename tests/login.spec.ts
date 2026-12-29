import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

const NO_MATCH = 'Epic sadface: Username and password do not match any user in this service';
const LOCKED_OUT = 'Epic sadface: Sorry, this user has been locked out.';
const NO_USERNAME = 'Epic sadface: Username is required';
const NO_PASSWORD = 'Epic sadface: Password is required';

test.describe('Login', () => {
  test(
    'LOGIN-01: standard user reaches the product list',
    { tag: '@smoke' },
    async ({ page, loginPage, header }) => {
      await loginPage.login(users.standard, PASSWORD);

      await expect(header.title).toHaveText('Products');
      await expect(page).toHaveURL(/\/inventory\.html$/);
    },
  );

  for (const username of [users.problem, users.error, users.visual]) {
    test(`LOGIN-02: ${username} can log in`, async ({ loginPage, header }) => {
      await loginPage.login(username, PASSWORD);

      await expect(header.title).toHaveText('Products');
    });
  }

  test('LOGIN-03: performance_glitch_user can log in, slowly', async ({ loginPage, header }) => {
    await loginPage.login(users.performanceGlitch, PASSWORD);

    // This account is slow on purpose.
    await expect(header.title).toHaveText('Products', { timeout: 25_000 });
  });

  test('LOGIN-04: works with the Enter key', async ({ loginPage, header }) => {
    await loginPage.username.fill(users.standard);
    await loginPage.username.press('Tab');
    await expect(loginPage.password).toBeFocused();
    await loginPage.password.fill(PASSWORD);
    await loginPage.password.press('Enter');

    await expect(header.title).toHaveText('Products');
  });

  test('LOGIN-05: password is hidden while typing', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('LOGIN-06: page lists the accepted accounts', async ({ page, loginPage }) => {
    await expect(loginPage.loginButton).toBeVisible();
    for (const username of Object.values(users)) {
      await expect(page.getByTestId('login-credentials')).toContainText(username);
    }
  });
});

test.describe('Rejected login', () => {
  const rejected = [
    { title: 'locked out user', username: users.lockedOut, password: PASSWORD, error: LOCKED_OUT },
    { title: 'wrong password', username: users.standard, password: 'wrong', error: NO_MATCH },
    {
      title: 'locked out user with a wrong password',
      username: users.lockedOut,
      password: 'wrong',
      error: NO_MATCH,
    },
    { title: 'unknown user', username: 'nobody', password: PASSWORD, error: NO_MATCH },
    {
      title: 'username in upper case',
      username: users.standard.toUpperCase(),
      password: PASSWORD,
      error: NO_MATCH,
    },
    {
      title: 'password in upper case',
      username: users.standard,
      password: PASSWORD.toUpperCase(),
      error: NO_MATCH,
    },
    {
      title: 'username with spaces around it',
      username: ` ${users.standard} `,
      password: PASSWORD,
      error: NO_MATCH,
    },
    {
      title: 'password with a space after it',
      username: users.standard,
      password: `${PASSWORD} `,
      error: NO_MATCH,
    },
    { title: 'username of only spaces', username: '   ', password: PASSWORD, error: NO_MATCH },
    {
      title: 'SQL injection',
      username: "' OR '1'='1' --",
      password: "' OR '1'='1' --",
      error: NO_MATCH,
    },
    {
      title: 'script tag',
      username: '<script>alert(1)</script>',
      password: PASSWORD,
      error: NO_MATCH,
    },
    {
      title: '5,000 character username',
      username: 'a'.repeat(5_000),
      password: PASSWORD,
      error: NO_MATCH,
    },
    { title: 'missing username', username: '', password: PASSWORD, error: NO_USERNAME },
    { title: 'missing password', username: users.standard, password: '', error: NO_PASSWORD },
    { title: 'empty form', username: '', password: '', error: NO_USERNAME },
  ];

  for (const { title, username, password, error } of rejected) {
    test(`LOGIN-07: rejects ${title}`, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.error).toHaveText(error);
      await expect(loginPage.errorIcons).toHaveCount(2);
      await expect(page).toHaveURL('/');
    });
  }

  test('LOGIN-08: error message can be dismissed', async ({ loginPage }) => {
    await loginPage.login('', '');
    await expect(loginPage.error).toBeVisible();

    await loginPage.dismissErrorButton.click();

    await expect(loginPage.error).toBeHidden();
    await expect(loginPage.errorIcons).toHaveCount(0);
  });

  test('LOGIN-09: user can correct the password and get in', async ({ loginPage, header }) => {
    await loginPage.login(users.standard, 'wrong');
    await expect(loginPage.error).toHaveText(NO_MATCH);
    await expect(loginPage.username).toHaveValue(users.standard);

    await loginPage.password.fill(PASSWORD);
    await loginPage.loginButton.click();

    await expect(header.title).toHaveText('Products');
  });
});
