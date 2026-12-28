import { test as base, expect } from '@playwright/test';
import { PASSWORD, users } from '../data/users';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { Header } from '../pages/header.component';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';

interface Fixtures {
  loginPage: LoginPage;
  header: Header;
  /** The product list, already logged in as standard_user. */
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  header: async ({ page }, use) => use(new Header(page)),
  inventoryPage: async ({ page, loginPage }, use) => {
    await loginPage.login(users.standard, PASSWORD);
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await use(new InventoryPage(page));
  },
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
});

export { expect };
