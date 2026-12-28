import { customer, TAX_RATE } from '../data/checkout';
import { products } from '../data/products';
import { expect, test } from '../fixtures/test';

const order = [products.backpack, products.bikeLight];

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, header, cartPage }) => {
    for (const { name } of order) {
      await inventoryPage.addToCart(name);
    }
    await header.openCart();
    await cartPage.checkoutButton.click();
    await expect(header.title).toHaveText('Checkout: Your Information');
  });

  test(
    'completes an order and empties the cart',
    { tag: '@smoke' },
    async ({ page, header, checkoutPage }) => {
      await checkoutPage.submitInformation(customer);
      await expect(header.title).toHaveText('Checkout: Overview');
      await checkoutPage.finishButton.click();

      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(header.cartBadge).toBeHidden();

      await checkoutPage.backHomeButton.click();
      await expect(header.title).toHaveText('Products');
    },
  );

  test('overview shows the right products and totals', async ({ checkoutPage }) => {
    await checkoutPage.submitInformation(customer);

    const subtotal = order.reduce((sum, { price }) => sum + price, 0);
    const tax = Number((subtotal * TAX_RATE).toFixed(2));

    await expect(checkoutPage.itemNames).toHaveText(order.map(({ name }) => name));
    await expect(checkoutPage.subtotal).toHaveText(`Item total: $${subtotal.toFixed(2)}`);
    await expect(checkoutPage.tax).toHaveText(`Tax: $${tax.toFixed(2)}`);
    await expect(checkoutPage.total).toHaveText(`Total: $${(subtotal + tax).toFixed(2)}`);
  });

  const missingFields = [
    { field: 'firstName', error: 'Error: First Name is required' },
    { field: 'lastName', error: 'Error: Last Name is required' },
    { field: 'postalCode', error: 'Error: Postal Code is required' },
  ] as const;

  for (const { field, error } of missingFields) {
    test(`requires ${field}`, async ({ page, checkoutPage }) => {
      await checkoutPage.submitInformation({ ...customer, [field]: '' });

      await expect(checkoutPage.error).toHaveText(error);
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  }

  test('cancel on the information step returns to the cart', async ({
    header,
    checkoutPage,
    cartPage,
  }) => {
    await checkoutPage.cancelButton.click();

    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(order.length);
  });

  test('cancel on the overview step keeps the cart', async ({ header, checkoutPage }) => {
    await checkoutPage.submitInformation(customer);
    await expect(header.title).toHaveText('Checkout: Overview');
    await checkoutPage.cancelButton.click();

    await expect(header.title).toHaveText('Products');
    await expect(header.cartBadge).toHaveText(String(order.length));
  });
});
