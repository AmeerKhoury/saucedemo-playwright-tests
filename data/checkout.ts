import type { Product } from './products';

const TAX_RATE = 0.08;

export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customer: Customer = {
  firstName: 'Test',
  lastName: 'Customer',
  postalCode: '11118',
};

// Calculated in cents, because adding prices like 9.99 + 49.99 gives rounding errors.
export function expectedTotals(order: Product[]) {
  const subtotal = order.reduce((sum, { price }) => sum + Math.round(price * 100), 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const format = (cents: number) => `$${(cents / 100).toFixed(2)}`;
  return { subtotal: format(subtotal), tax: format(tax), total: format(subtotal + tax) };
}
