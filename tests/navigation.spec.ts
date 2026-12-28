import { products } from '../data/products';
import { expect, test } from '../fixtures/test';

test.describe('Side menu', () => {
  test('opens and closes', async ({ inventoryPage, header }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await expect(header.menu).toHaveAttribute('aria-hidden', 'true');

    await header.openMenu();
    await expect(header.menu).toHaveAttribute('aria-hidden', 'false');
    await expect(header.allItemsLink).toBeInViewport();

    await header.closeMenu();
    await expect(header.menu).toHaveAttribute('aria-hidden', 'true');
    await expect(header.allItemsLink).not.toBeInViewport();
  });

  test('"All Items" returns to the product list', async ({ inventoryPage, header }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await header.openCart();
    await expect(header.title).toHaveText('Your Cart');

    await header.openMenu();
    await header.allItemsLink.click();

    await expect(header.title).toHaveText('Products');
  });

  test('"About" links to Sauce Labs', async ({ inventoryPage, header }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await header.openMenu();

    await expect(header.aboutLink).toHaveAttribute('href', 'https://saucelabs.com/');
  });

  test('"Dynamic Catalog" expands and collapses', async ({ inventoryPage, header }) => {
    await expect(inventoryPage.items).toHaveCount(6);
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
  const links = [
    { id: 'social-x', href: 'https://x.com/saucelabs' },
    { id: 'social-facebook', href: 'https://www.facebook.com/saucelabs' },
    { id: 'social-linkedin', href: 'https://www.linkedin.com/company/sauce-labs/' },
  ];

  for (const { id, href } of links) {
    test(`${id} links to the right page in a new tab`, async ({ page, inventoryPage }) => {
      await expect(inventoryPage.items).toHaveCount(6);

      await expect(page.getByTestId(id)).toHaveAttribute('href', href);
      await expect(page.getByTestId(id)).toHaveAttribute('target', '_blank');
    });
  }

  test('shows the current year', async ({ page, inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);

    const year = await page.evaluate(() => new Date().getFullYear());
    await expect(page.getByTestId('footer-copy')).toContainText(`© ${year} Sauce Labs`);
  });
});
