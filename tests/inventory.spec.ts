import { allProducts, formatPrice, products } from '../data/products';
import { expect, test } from '../fixtures/test';
import type { SortOption } from '../pages/inventory.page';

test.describe('Product list', () => {
  test(
    'shows every product with its price and a description',
    { tag: '@smoke' },
    async ({ inventoryPage }) => {
      await expect(inventoryPage.items).toHaveCount(allProducts.length);

      for (const { name, price } of allProducts) {
        const item = inventoryPage.item(name);
        await expect(item.getByTestId('inventory-item-price')).toHaveText(formatPrice(price));
        await expect(item.getByTestId('inventory-item-desc')).toHaveText(/\w{3,}/);
        await expect(inventoryPage.addButton(name)).toBeEnabled();
      }
    },
  );

  test('every product has its own image, and it loads', async ({ inventoryPage }) => {
    await expect(inventoryPage.images).toHaveCount(allProducts.length);

    const sources = new Set<string>();
    for (const image of await inventoryPage.images.all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0);
      sources.add((await image.getAttribute('src')) ?? '');
    }
    expect(sources.size).toBe(allProducts.length);
  });
});

test.describe('Sorting', () => {
  const byName = allProducts.map(({ name }) => name).sort((a, b) => a.localeCompare(b));
  const byPrice = allProducts.map(({ price }) => price).sort((a, b) => a - b);

  test('offers four options and starts with name, A to Z', async ({ inventoryPage }) => {
    await expect(inventoryPage.sortSelect.getByRole('option')).toHaveText([
      'Name (A to Z)',
      'Name (Z to A)',
      'Price (low to high)',
      'Price (high to low)',
    ]);
    await expect(inventoryPage.activeSort).toHaveText('Name (A to Z)');
    await expect(inventoryPage.names).toHaveText(byName);
  });

  const nameSorts: { option: SortOption; label: string; expected: string[] }[] = [
    { option: 'za', label: 'Name (Z to A)', expected: byName.toReversed() },
    { option: 'az', label: 'Name (A to Z)', expected: byName },
  ];
  for (const { option, label, expected } of nameSorts) {
    test(`sorts by ${label}`, async ({ inventoryPage }) => {
      // Start from another order, so "A to Z" cannot pass without doing anything.
      await inventoryPage.sortBy('hilo');
      await expect(inventoryPage.names.first()).toHaveText(products.fleeceJacket.name);

      await inventoryPage.sortBy(option);

      await expect(inventoryPage.names).toHaveText(expected);
      await expect(inventoryPage.activeSort).toHaveText(label);
    });
  }

  const priceSorts: { option: SortOption; label: string; expected: number[] }[] = [
    { option: 'lohi', label: 'Price (low to high)', expected: byPrice },
    { option: 'hilo', label: 'Price (high to low)', expected: byPrice.toReversed() },
  ];
  for (const { option, label, expected } of priceSorts) {
    test(`sorts by ${label}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      await expect(inventoryPage.prices).toHaveText(expected.map(formatPrice));
      await expect(inventoryPage.activeSort).toHaveText(label);
    });
  }

  test('keeps names and prices together', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.names.first()).toHaveText(products.fleeceJacket.name);

    for (const { name, price } of allProducts) {
      await expect(inventoryPage.item(name).getByTestId('inventory-item-price')).toHaveText(
        formatPrice(price),
      );
    }
  });

  test('keeps products in the cart', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(products.onesie.name);
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.names.first()).toHaveText(products.fleeceJacket.name);

    await expect(inventoryPage.items.getByRole('button', { name: 'Remove' })).toHaveCount(1);
    await expect(inventoryPage.removeButton(products.onesie.name)).toBeVisible();
    await expect(header.cartBadge).toHaveText('1');
  });
});

test.describe('Product page', () => {
  for (const { name, price } of allProducts) {
    test(`shows ${name}`, async ({ inventoryPage, productPage }) => {
      const description = await inventoryPage
        .item(name)
        .getByTestId('inventory-item-desc')
        .innerText();
      await inventoryPage.openProduct(name);

      await expect(productPage.name).toHaveText(name);
      await expect(productPage.price).toHaveText(formatPrice(price));
      await expect(productPage.description).toHaveText(description);
      await expect(productPage.image).toHaveAttribute('alt', name);
    });
  }

  const { name } = products.fleeceJacket;

  test('opens from the product image', async ({ inventoryPage, productPage }) => {
    await inventoryPage.item(name).getByRole('img').click();

    await expect(productPage.name).toHaveText(name);
  });

  test('adds and removes the product', async ({ inventoryPage, productPage, header }) => {
    await inventoryPage.openProduct(name);

    await productPage.addButton.click();
    await expect(header.cartBadge).toHaveText('1');

    await productPage.removeButton.click();
    await expect(header.cartBadge).toBeHidden();
    await expect(productPage.addButton).toBeVisible();
  });

  test('knows that the product is already in the cart', async ({ inventoryPage, productPage }) => {
    await inventoryPage.addToCart(name);
    await inventoryPage.openProduct(name);

    await expect(productPage.name).toHaveText(name);
    await expect(productPage.removeButton).toBeVisible();
    await expect(productPage.addButton).toBeHidden();
  });

  test('back button returns to the list', async ({ inventoryPage, productPage, header }) => {
    await inventoryPage.openProduct(name);
    await productPage.backButton.click();

    await expect(header.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  test('opens from a direct link', async ({ inventoryPage, productPage, openAddress }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
    await openAddress('/inventory-item.html?id=4');

    await expect(productPage.name).toHaveText(products.backpack.name);
  });

  for (const query of ['?id=6', '?id=-1', '?id=abc', '?id=', '']) {
    test(`says "not found" for "inventory-item.html${query}"`, async ({
      inventoryPage,
      productPage,
      openAddress,
    }) => {
      await expect(inventoryPage.items).toHaveCount(allProducts.length);
      await openAddress(`/inventory-item.html${query}`);

      await expect(productPage.name).toHaveText('ITEM NOT FOUND');
    });
  }
});
