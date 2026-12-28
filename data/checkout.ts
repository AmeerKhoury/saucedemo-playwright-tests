export const TAX_RATE = 0.08;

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
