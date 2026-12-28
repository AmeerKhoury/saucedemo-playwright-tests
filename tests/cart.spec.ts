import { products } from '../data/products';
import { PASSWORD, users } from '../data/users';
import { expect, test } from '../fixtures/test';

const { backpack, bikeLight, onesie } = products;

test.describe('Cart', () => {
  test('starts empty', async ({ inventoryPage, header, cartPage }) => {
    await expect(inventoryPage.items).not.toHaveCount(0);
    await expect(header.cartBadge).toBeHidden();

    await header.openCart();

    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(0);
  });

  test(
    'contains the products that were added',
    { tag: '@smoke' },
    async ({ inventoryPage, header, cartPage }) => {
      await inventoryPage.addToCart(backpack.name);
      await expect(header.cartBadge).toHaveText('1');
      await inventoryPage.addToCart(bikeLight.name);
      await expect(header.cartBadge).toHaveText('2');

      await header.openCart();

      await expect(cartPage.names).toHaveText([backpack.name, bikeLight.name]);
      await expect(cartPage.prices).toHaveText([`$${backpack.price}`, `$${bikeLight.price}`]);
      await expect(cartPage.quantities).toHaveText(['1', '1']);
    },
  );

  test('product can be removed from the list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(inventoryPage.removeButton(backpack.name)).toBeVisible();

    await inventoryPage.removeFromCart(backpack.name);

    await expect(inventoryPage.addButton(backpack.name)).toBeVisible();
    await expect(header.cartBadge).toBeHidden();
  });

  test('removing one product keeps the others', async ({ inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await inventoryPage.addToCart(onesie.name);
    await header.openCart();

    await cartPage.remove(backpack.name);

    await expect(cartPage.names).toHaveText([onesie.name]);
    await expect(header.cartBadge).toHaveText('1');
  });

  test('is kept while shopping continues', async ({ page, inventoryPage, header, cartPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.openCart();
    await cartPage.continueShoppingButton.click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.removeButton(backpack.name)).toBeVisible();
    await expect(header.cartBadge).toHaveText('1');
  });

  test('is kept after logging out and in again', async ({ inventoryPage, header, loginPage }) => {
    await inventoryPage.addToCart(backpack.name);
    await header.logout();
    await loginPage.login(users.standard, PASSWORD);

    await expect(header.cartBadge).toHaveText('1');
  });

  test('is emptied by "Reset App State"', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(backpack.name);
    await expect(header.cartBadge).toHaveText('1');

    await header.resetAppState();

    await expect(header.cartBadge).toBeHidden();
  });
});
