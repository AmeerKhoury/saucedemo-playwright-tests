import type { Locator, Page } from '@playwright/test';

// The top bar (title, cart, side menu) that every page has after login.
export class Header {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menu: Locator;
  readonly hiddenMenu: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly dynamicCatalogLink: Locator;
  readonly dynamicCatalogSubmenu: Locator;
  readonly openMenuButton: Locator;
  readonly closeMenuButton: Locator;
  readonly logoutLink: Locator;
  readonly resetLink: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menu = page.locator('.bm-menu-wrap');
    this.hiddenMenu = page.locator('.bm-menu-wrap[hidden]');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.dynamicCatalogLink = page.getByTestId('dynamic-catalog-sidebar-link');
    this.dynamicCatalogSubmenu = page.getByTestId('dynamic-catalog-submenu');
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetLink = page.getByTestId('reset-sidebar-link');
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  // The side menu needs half a second to hide after a page opens. Until then it can steal the focus
  // from an input, and opening it can leave it invisible (BUG-34).
  async waitUntilReady(): Promise<void> {
    // Not menu.waitFor({ state: 'hidden' }): that also passes when the page has not loaded yet.
    await this.hiddenMenu.waitFor({ state: 'attached' });
  }

  async openMenu(): Promise<void> {
    await this.waitUntilReady();
    await this.openMenuButton.click();
  }

  async closeMenu(): Promise<void> {
    await this.closeMenuButton.click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }

  async resetAppState(): Promise<void> {
    await this.openMenu();
    await this.resetLink.click();
  }

  async openDynamicCatalogMenu(): Promise<void> {
    await this.openMenu();
    await this.dynamicCatalogLink.click();
  }

  dynamicCatalogPageLink(name: 'Lazy Load' | 'Spinner' | 'Slider'): Locator {
    return this.dynamicCatalogSubmenu.getByRole('button', { name });
  }
}
