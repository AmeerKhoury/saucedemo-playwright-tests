export interface Product {
  name: string;
  price: number;
  image: string; // start of the image file name
}

// Same order as the product ids on the site (0 to 5).
export const products = {
  bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99, image: 'bike-light' },
  boltShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99, image: 'bolt-shirt' },
  onesie: { name: 'Sauce Labs Onesie', price: 7.99, image: 'red-onesie' },
  redShirt: { name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99, image: 'red-tatt' },
  backpack: { name: 'Sauce Labs Backpack', price: 29.99, image: 'sauce-backpack' },
  fleeceJacket: { name: 'Sauce Labs Fleece Jacket', price: 49.99, image: 'sauce-pullover' },
} satisfies Record<string, Product>;

export const allProducts: Product[] = Object.values(products);

export const formatPrice = (price: number): string => `$${price.toFixed(2)}`;
