import { allProducts, products } from '../data/products';
import { expect, test } from '../fixtures/test';

test.describe('Side menu', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  test('NAV-01: opens and closes', async ({ header }) => {
    await expect(header.menu).toHaveAttribute('aria-hidden', 'true');

    await header.openMenu();
    await expect(header.menu).toHaveAttribute('aria-hidden', 'false');
    await expect(header.allItemsLink).toBeInViewport();

    await header.closeMenu();
    await expect(header.menu).toHaveAttribute('aria-hidden', 'true');
    await expect(header.allItemsLink).not.toBeInViewport();
  });

  test('NAV-02: "All Items" returns to the product list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await header.openCart();
    await expect(header.title).toHaveText('Your Cart');

    await header.openMenu();
    await header.allItemsLink.click();

    await expect(header.title).toHaveText('Products');
  });

  test('NAV-03: "About" links to Sauce Labs', async ({ header }) => {
    await header.openMenu();

    await expect(header.aboutLink).toHaveAttribute('href', 'https://saucelabs.com/');
  });

  test('NAV-04: "Dynamic Catalog" expands and collapses', async ({ header }) => {
    await header.openMenu();
    await expect(header.dynamicCatalogSubmenu).toBeHidden();

    await header.dynamicCatalogLink.click();
    await expect(header.dynamicCatalogSubmenu.getByRole('button')).toHaveText([
      'Lazy Load',
      'Spinner',
      'Slider',
    ]);

    await header.dynamicCatalogLink.click();
    await expect(header.dynamicCatalogSubmenu).toBeHidden();
  });
});

test.describe('Footer', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  const links = [
    { id: 'social-x', href: 'https://x.com/saucelabs' },
    { id: 'social-facebook', href: 'https://www.facebook.com/saucelabs' },
    { id: 'social-linkedin', href: 'https://www.linkedin.com/company/sauce-labs/' },
  ];

  for (const { id, href } of links) {
    test(`NAV-05: ${id} links to the right page in a new tab`, async ({ page }) => {
      await expect(page.getByTestId(id)).toHaveAttribute('href', href);
      await expect(page.getByTestId(id)).toHaveAttribute('target', '_blank');
    });
  }

  test('NAV-06: shows the current year', async ({ page }) => {
    const year = await page.evaluate(() => new Date().getFullYear());
    await expect(page.getByTestId('footer-copy')).toContainText(`© ${year} Sauce Labs`);
  });
});
