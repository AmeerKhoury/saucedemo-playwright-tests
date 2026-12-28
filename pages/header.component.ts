import type { Locator, Page } from '@playwright/test';

/** The bar at the top of every page after login: title, cart icon and side menu. */
export class Header {
  readonly title: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menu: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly dynamicCatalogLink: Locator;
  readonly dynamicCatalogSubmenu: Locator;
  private readonly openMenuButton: Locator;
  private readonly closeMenuButton: Locator;
  private readonly logoutLink: Locator;
  private readonly resetLink: Locator;

  constructor(page: Page) {
    this.title = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.menu = page.locator('.bm-menu-wrap');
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

  /**
   * Waits until the page has finished opening. The closed side menu takes away the keyboard focus right
   * after a page opens and hides itself half a second later. Before that, typed text can get lost and the
   * menu can open without becoming visible (BUG-34).
   */
  async waitUntilReady(): Promise<void> {
    await this.menu.waitFor({ state: 'hidden' });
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
