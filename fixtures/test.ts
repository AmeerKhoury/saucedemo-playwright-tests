import { test as base, expect } from '@playwright/test';
import { allProducts } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { Header } from '../pages/header.component';
import { InventoryPage } from '../pages/inventory.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';

interface Options {
  user: string; // the account inventoryPage logs in with
}

interface Fixtures {
  loginPage: LoginPage;
  header: Header;
  inventoryPage: InventoryPage; // already logged in
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  openAddress: (path: string) => Promise<void>;
}

export const test = base.extend<Options & Fixtures>({
  user: [users.standard, { option: true }],
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  header: async ({ page }, use) => use(new Header(page)),
  inventoryPage: async ({ page, loginPage, user }, use) => {
    await loginPage.login(user, PASSWORD);
    const inventoryPage = new InventoryPage(page);
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    // On a phone the buttons move while the images load, so wait for all images.
    await expect
      .poll(() =>
        inventoryPage.images.evaluateAll((images: HTMLImageElement[]) =>
          images.every((image) => image.complete),
        ),
      )
      .toBe(true);
    await use(inventoryPage);
  },
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  openAddress: async ({ page }, use) =>
    use(async (path) => {
      // The site first sends a small page that redirects to the real one, so don't wait for it to load.
      await page.goto(path, { waitUntil: 'commit' });
    }),
});

export { expect };
