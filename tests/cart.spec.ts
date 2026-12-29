import { allProducts, formatPrice, products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

const { backpack, bikeLight, onesie } = products;

test.describe('Cart', () => {
  test('CART-01: starts empty', async ({ inventoryPage, header, cartPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await expect(header.cartBadge).toBeHidden();

    await header.openCart();

    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(0);
  });

  test(
    'CART-02: contains the products that were added',
    { tag: '@smoke' },
    async ({ inventoryPage, header, cartPage }) => {
      await inventoryPage.addToCart(backpack.name);
      await expect(header.cartBadge).toHaveText('1');
      await inventoryPage.addToCart(bikeLight.name);
      await expect(header.cartBadge).toHaveText('2');

      await header.openCart();

      await expect(cartPage.names).toHaveText([backpack.name, bikeLight.name]);
      await expect(cartPage.prices).toHaveText(
        [backpack, bikeLight].map((p) => formatPrice(p.price)),
      );
      await expect(cartPage.quantities).toHaveText(['1', '1']);
    },
  );

  test('CART-03: holds every product at once', async ({ inventoryPage, header, cartPage }) => {
    for (const { name } of allProducts) {
      await inventoryPage.addToCart(name);
    }
    await expect(header.cartBadge).toHaveText(String(allProducts.length));

    await header.openCart();

    await expect(cartPage.names).toHaveText(allProducts.map(({ name }) => name));
  });

  test('CART-04: product can be removed from the list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(inventoryPage.addButton(backpack.name)).toBeHidden();

    await inventoryPage.removeFromCart(backpack.name);

    await expect(inventoryPage.addButton(backpack.name)).toBeVisible();
    await expect(header.cartBadge).toBeHidden();
  });

  test('CART-05: removed product can be added again', async ({
    inventoryPage,
    header,
    cartPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await inventoryPage.removeFromCart(backpack.name);
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();

    await expect(cartPage.names).toHaveText([backpack.name]);
    await expect(header.cartBadge).toHaveText('1');
  });

  test('CART-06: removing one product keeps the others', async ({
    inventoryPage,
    header,
    cartPage,
  }) => {
    for (const { name } of [backpack, bikeLight, onesie]) {
      await inventoryPage.addToCart(name);
    }
    await header.openCart();

    await cartPage.remove(bikeLight.name);

    await expect(cartPage.names).toHaveText([backpack.name, onesie.name]);
    await expect(header.cartBadge).toHaveText('2');

    // Open the cart again to check that the change was saved.
    await cartPage.continueShoppingButton.click();
    await expect(inventoryPage.addButton(bikeLight.name)).toBeVisible();
    await header.openCart();
    await expect(cartPage.names).toHaveText([backpack.name, onesie.name]);
  });

  test('CART-07: is empty after removing the last product', async ({
    inventoryPage,
    header,
    cartPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.remove(backpack.name);

    await expect(cartPage.items).toHaveCount(0);
    await expect(header.cartBadge).toBeHidden();

    await cartPage.continueShoppingButton.click();
    await expect(inventoryPage.addButton(backpack.name)).toBeVisible();
  });

  test('CART-08: product name opens the product page', async ({
    inventoryPage,
    header,
    cartPage,
    productPage,
  }) => {
    await inventoryPage.addToCart(onesie.name);
    await header.openCart();
    await cartPage.names.click();

    await expect(productPage.name).toHaveText(onesie.name);
  });

  test('CART-09: is kept while shopping continues', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.continueShoppingButton.click();

    await expect(header.title).toHaveText('Products');
    await expect(inventoryPage.removeButton(backpack.name)).toBeVisible();
    await expect(header.cartBadge).toHaveText('1');
  });

  test('CART-10: is kept after a page reload', async ({ inventoryPage, cartPage, openAddress }) => {
    await inventoryPage.addToCart(backpack.name);
    await openAddress('/cart.html');

    await expect(cartPage.names).toHaveText([backpack.name]);
  });

  test('CART-11: is kept after logging out and in again', async ({
    inventoryPage,
    header,
    loginPage,
  }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.logout();
    await loginPage.login(users.standard, PASSWORD);

    await expect(header.cartBadge).toHaveText('1');
  });

  test('CART-12: is emptied by "Reset App State"', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(header.cartBadge).toHaveText('1');

    await header.resetAppState();
    await expect(header.cartBadge).toBeHidden();
    await header.closeMenu();
    await header.openCart();

    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(0);
  });
});
