import { readFile } from 'node:fs/promises';
import { customer, expectedTotals } from '../data/checkout';
import { allProducts, formatPrice, products, type Product } from '../data/products';
import { expect, test } from '../fixtures/test';
import { readPdfText } from '../utils/pdf';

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
    'CHECKOUT-01: completes an order and empties the cart',
    { tag: '@smoke' },
    async ({ page, header, checkoutPage, cartPage }) => {
      await checkoutPage.submitInformation(customer);
      await expect(header.title).toHaveText('Checkout: Overview');
      await checkoutPage.finish();

      await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(header.cartBadge).toBeHidden();

      await checkoutPage.backHomeButton.click();
      await expect(header.title).toHaveText('Products');
      await header.openCart();
      await expect(header.title).toHaveText('Your Cart');
      await expect(cartPage.items).toHaveCount(0);
    },
  );

  test('CHECKOUT-02: overview shows products, payment, shipping and totals', async ({
    checkoutPage,
  }) => {
    await checkoutPage.submitInformation(customer);
    const { subtotal, tax, total } = expectedTotals(order);

    await expect(checkoutPage.itemNames).toHaveText(order.map(({ name }) => name));
    await expect(checkoutPage.itemPrices).toHaveText(order.map(({ price }) => formatPrice(price)));
    await expect(checkoutPage.paymentInformation).toHaveText('SauceCard #31337');
    await expect(checkoutPage.shippingInformation).toHaveText('Free Pony Express Delivery!');
    await expect(checkoutPage.subtotal).toHaveText(`Item total: ${subtotal}`);
    await expect(checkoutPage.tax).toHaveText(`Tax: ${tax}`);
    await expect(checkoutPage.total).toHaveText(`Total: ${total}`);
  });

  test('CHECKOUT-03: receipt PDF matches the order', async ({ page, checkoutPage }) => {
    await checkoutPage.submitInformation(customer);
    await checkoutPage.finish();

    const downloadPromise = page.waitForEvent('download');
    await checkoutPage.receiptButton.click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(
      /^swag-labs-order-\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}\.pdf$/,
    );
    const text = await readPdfText(await readFile(await download.path()));
    const { subtotal, tax, total } = expectedTotals(order);
    expect(text).toContain(`${customer.firstName} ${customer.lastName}`);
    expect(text).toContain(customer.postalCode);
    for (const { name, price } of order) {
      expect(text).toContain(`${name} ${formatPrice(price)}`);
    }
    expect(text).toContain(`Item total ${subtotal}`);
    expect(text).toContain(`Tax ${tax}`);
    expect(text).toContain(`Total ${total}`);
  });

  const missingFields = [
    { title: 'first name', values: { firstName: '' }, error: 'Error: First Name is required' },
    { title: 'last name', values: { lastName: '' }, error: 'Error: Last Name is required' },
    { title: 'postal code', values: { postalCode: '' }, error: 'Error: Postal Code is required' },
    {
      title: 'first name before the other fields',
      values: { firstName: '', lastName: '', postalCode: '' },
      error: 'Error: First Name is required',
    },
  ];
  for (const { title, values, error } of missingFields) {
    test(`CHECKOUT-04: requires ${title}`, async ({ page, checkoutPage }) => {
      await checkoutPage.submitInformation({ ...customer, ...values });

      await expect(checkoutPage.error).toHaveText(error);
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    });
  }

  test('CHECKOUT-05: error can be dismissed and corrected', async ({ header, checkoutPage }) => {
    await checkoutPage.submitInformation({ ...customer, postalCode: '' });
    await expect(checkoutPage.error).toBeVisible();
    await checkoutPage.dismissErrorButton.click();
    await expect(checkoutPage.error).toBeHidden();

    await checkoutPage.postalCode.fill(customer.postalCode);
    await checkoutPage.continueButton.click();

    await expect(header.title).toHaveText('Checkout: Overview');
  });

  const unusualCustomers = [
    { title: 'Arabic name', firstName: 'ليلى', lastName: 'حداد', postalCode: '11118' },
    {
      title: 'apostrophe and hyphen',
      firstName: 'Anne-Marie',
      lastName: "O'Brien",
      postalCode: '1',
    },
    { title: 'British postcode', firstName: 'Test', lastName: 'Customer', postalCode: 'SW1A 1AA' },
    {
      title: '1,000 character name',
      firstName: 'a'.repeat(1_000),
      lastName: 'b'.repeat(1_000),
      postalCode: '11118',
    },
  ];
  for (const { title, ...unusualCustomer } of unusualCustomers) {
    test(`CHECKOUT-06: accepts ${title}`, async ({ header, checkoutPage }) => {
      await checkoutPage.submitInformation(unusualCustomer);

      await expect(header.title).toHaveText('Checkout: Overview');
      await expect(checkoutPage.itemNames).toHaveCount(order.length);
    });
  }

  test('CHECKOUT-07: cancel on the information step returns to the cart', async ({
    header,
    checkoutPage,
    cartPage,
  }) => {
    await checkoutPage.cancelButton.click();

    await expect(header.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(order.length);
  });

  test('CHECKOUT-08: cancel on the overview step keeps the cart', async ({
    header,
    checkoutPage,
  }) => {
    await checkoutPage.submitInformation(customer);
    await expect(header.title).toHaveText('Checkout: Overview');
    await checkoutPage.cancelButton.click();

    await expect(header.title).toHaveText('Products');
    await expect(header.cartBadge).toHaveText(String(order.length));
  });

  test('CHECKOUT-09: browser back from the overview returns to the information step', async ({
    page,
    header,
    checkoutPage,
  }) => {
    await checkoutPage.submitInformation(customer);
    await expect(header.title).toHaveText('Checkout: Overview');
    await page.goBack();

    await expect(header.title).toHaveText('Checkout: Your Information');
    await expect(header.cartBadge).toHaveText(String(order.length));
  });
});

test.describe('Order totals', () => {
  const orders: { title: string; items: Product[] }[] = [
    { title: 'the cheapest product', items: [products.onesie] },
    { title: 'the most expensive product', items: [products.fleeceJacket] },
    { title: 'two products with the same price', items: [products.boltShirt, products.redShirt] },
    { title: 'every product', items: allProducts },
  ];

  for (const { title, items } of orders) {
    test(`CHECKOUT-10: are right for ${title}`, async ({
      inventoryPage,
      header,
      cartPage,
      checkoutPage,
    }) => {
      for (const { name } of items) {
        await inventoryPage.addToCart(name);
      }
      await header.openCart();
      await cartPage.checkoutButton.click();
      await checkoutPage.submitInformation(customer);

      const { subtotal, tax, total } = expectedTotals(items);
      await expect(checkoutPage.itemNames).toHaveCount(items.length);
      await expect(checkoutPage.subtotal).toHaveText(`Item total: ${subtotal}`);
      await expect(checkoutPage.tax).toHaveText(`Tax: ${tax}`);
      await expect(checkoutPage.total).toHaveText(`Total: ${total}`);
    });
  }
});
