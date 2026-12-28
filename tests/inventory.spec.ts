import { allProducts, products } from '../data/products';
import { expect, test } from '../fixtures/test';
import type { SortOption } from '../pages/inventory.page';

const formatPrice = (price: number) => `$${price}`;

test.describe('Product list', () => {
  test('shows every product with the right price', { tag: '@smoke' }, async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);

    for (const { name, price } of allProducts) {
      await expect(inventoryPage.item(name).getByTestId('inventory-item-price')).toHaveText(
        formatPrice(price),
      );
    }
  });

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

  const byName = allProducts.map(({ name }) => name).sort((a, b) => a.localeCompare(b));
  const byPrice = allProducts.map(({ price }) => price).sort((a, b) => a - b);

  test('is sorted by name from A to Z by default', async ({ inventoryPage }) => {
    await expect(inventoryPage.names).toHaveText(byName);
  });

  const nameSorts: { option: SortOption; title: string; expected: string[] }[] = [
    { option: 'za', title: 'name, Z to A', expected: byName.toReversed() },
    { option: 'az', title: 'name, A to Z', expected: byName },
  ];
  for (const { option, title, expected } of nameSorts) {
    test(`sorts by ${title}`, async ({ inventoryPage }) => {
      // Start from another order, so "A to Z" cannot pass without doing anything.
      await inventoryPage.sortBy('hilo');
      await inventoryPage.sortBy(option);

      await expect(inventoryPage.names).toHaveText(expected);
    });
  }

  const priceSorts: { option: SortOption; title: string; expected: number[] }[] = [
    { option: 'lohi', title: 'price, low to high', expected: byPrice },
    { option: 'hilo', title: 'price, high to low', expected: byPrice.toReversed() },
  ];
  for (const { option, title, expected } of priceSorts) {
    test(`sorts by ${title}`, async ({ inventoryPage }) => {
      await inventoryPage.sortBy(option);

      await expect(inventoryPage.prices).toHaveText(expected.map(formatPrice));
    });
  }
});

test.describe('Product page', () => {
  const { name, price } = products.fleeceJacket;

  test('shows the product that was clicked', async ({ inventoryPage, productPage }) => {
    await inventoryPage.openProduct(name);

    await expect(productPage.name).toHaveText(name);
    await expect(productPage.price).toHaveText(formatPrice(price));
  });

  test('adds and removes the product', async ({ inventoryPage, productPage, header }) => {
    await inventoryPage.openProduct(name);

    await productPage.addButton.click();
    await expect(header.cartBadge).toHaveText('1');

    await productPage.removeButton.click();
    await expect(header.cartBadge).toBeHidden();
    await expect(productPage.addButton).toBeVisible();
  });

  test('back button returns to the list', async ({ page, inventoryPage, productPage }) => {
    await inventoryPage.openProduct(name);
    await productPage.backButton.click();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });
});
