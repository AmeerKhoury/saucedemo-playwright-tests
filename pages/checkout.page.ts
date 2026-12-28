import type { Locator, Page } from '@playwright/test';
import type { Customer } from '../data/checkout';
import { Header } from './header.component';

/** The three checkout steps: your information, overview and complete. */
export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly error: Locator;
  readonly dismissErrorButton: Locator;

  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;

  readonly completeImage: Locator;
  readonly completeHeader: Locator;
  readonly backHomeButton: Locator;
  readonly receiptButton: Locator;

  private readonly header: Header;

  constructor(page: Page) {
    this.header = new Header(page);

    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.error = page.getByTestId('error');
    this.dismissErrorButton = page.getByTestId('error-button');

    const summary = page.getByTestId('checkout-summary-container');
    this.itemNames = summary.getByTestId('inventory-item-name');
    this.itemPrices = summary.getByTestId('inventory-item-price');
    this.paymentInformation = page.getByTestId('payment-info-value');
    this.shippingInformation = page.getByTestId('shipping-info-value');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');

    this.completeImage = page.getByTestId('pony-express');
    this.completeHeader = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
    this.receiptButton = page.getByTestId('generate-pdf-order');
  }

  async submitInformation(customer: Customer): Promise<void> {
    await this.header.waitUntilReady();
    await this.firstName.fill(customer.firstName);
    await this.lastName.fill(customer.lastName);
    await this.postalCode.fill(customer.postalCode);
    await this.continueButton.click();
  }

  /** Finishes the order and waits for the image, because loading it moves the buttons below it. */
  async finish(): Promise<void> {
    await this.finishButton.click();
    await this.completeImage.waitFor();
  }
}
