/**
 * Format an Offer price, e.g. 1296.99 USD -> "$1,296.99"
 */
export function formatPrice(price: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
    price,
  );
}
