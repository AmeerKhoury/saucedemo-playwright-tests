import { allProducts, formatPrice, products } from '../data/products';
import { expect, test } from '../fixtures/test';

test.describe('Dynamic catalog', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  for (const name of ['Lazy Load', 'Spinner', 'Slider'] as const) {
    test(`CATALOG-01: side menu opens the ${name} page`, async ({ header }) => {
      await header.openDynamicCatalogMenu();
      await header.dynamicCatalogPageLink(name).click();

      await expect(header.title).toHaveText(`Dynamic Catalog - ${name}`);
    });
  }

  test('CATALOG-02: lazy load shows more products while scrolling', async ({ page, header }) => {
    await header.openDynamicCatalogMenu();
    await header.dynamicCatalogPageLink('Lazy Load').click();
    await expect(header.title).toHaveText('Dynamic Catalog - Lazy Load');
    await expect(page.getByTestId('lazy-load-item-0-name')).toHaveText(products.bikeLight.name);

    // This item is only added after scrolling down.
    const laterItem = page.getByTestId('lazy-load-item-20');
    await expect(laterItem).toHaveCount(0);

    await expect(async () => {
      await page.getByTestId('footer').scrollIntoViewIfNeeded();
      await expect(laterItem).toBeAttached({ timeout: 200 });
    }).toPass({ timeout: 15_000 });

    await laterItem.scrollIntoViewIfNeeded();
    await expect(page.getByTestId('lazy-load-item-20-name')).toHaveText(
      'Sauce Labs Bolt T-Shirt (XXL)',
    );
  });

  test('CATALOG-03: spinner is replaced by the products', async ({ page, header, openAddress }) => {
    // Stop the clock, otherwise the spinner can be gone before it is checked.
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1_000);
    await openAddress('/dynamic-catalog-spinner.html');
    await expect(header.title).toHaveText('Dynamic Catalog - Spinner');

    const spinner = page.getByRole('status', { name: 'Loading' });
    const grid = page.getByTestId('dynamic-catalog-spinner-grid');
    await expect(spinner).toBeVisible();
    await expect(grid).toBeHidden();

    await page.clock.runFor(3_000);

    await expect(spinner).toBeHidden();
    for (const [id, { name, price }] of allProducts.entries()) {
      await expect(grid.getByTestId(`spinner-item-${id}-name`)).toHaveText(name);
      await expect(grid.getByTestId(`spinner-item-${id}-price`)).toHaveText(formatPrice(price));
    }
  });

  test('CATALOG-04: slider moves on by itself and with the dots', async ({
    page,
    header,
    openAddress,
  }) => {
    // Stop the clock, so the slider only moves when the test moves the time.
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + 1_000);
    await openAddress('/dynamic-catalog-slider.html');
    await expect(header.title).toHaveText('Dynamic Catalog - Slider');

    const name = page.getByTestId('dynamic-catalog-slider-item-name');
    const dot = (index: number) => page.getByTestId(`dynamic-catalog-slider-dot-${index}`);
    await expect(name).toHaveText(products.bikeLight.name);

    await page.clock.runFor(2_000);
    await expect(name).toHaveText(products.boltShirt.name);
    await expect(dot(1)).toHaveAttribute('aria-current', 'true');

    await dot(5).click();
    await expect(name).toHaveText(products.fleeceJacket.name);
    await expect(dot(5)).toHaveAttribute('aria-current', 'true');
    await expect(dot(1)).toHaveAttribute('aria-current', 'false');

    // After the last product it starts again.
    await page.clock.runFor(2_000);
    await expect(name).toHaveText(products.bikeLight.name);
  });
});
