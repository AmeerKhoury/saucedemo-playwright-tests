import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly items: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly quantities: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(private readonly page: Page) {
    // The product list has the same test ids, so search only inside the cart.
    this.items = page.getByTestId('cart-contents-container').getByTestId('inventory-item');
    this.names = this.items.getByTestId('inventory-item-name');
    this.prices = this.items.getByTestId('inventory-item-price');
    this.quantities = this.items.getByTestId('item-quantity');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async remove(name: string): Promise<void> {
    await this.items
      .filter({ has: this.page.getByText(name, { exact: true }) })
      .getByRole('button', { name: 'Remove' })
      .click();
  }
}
