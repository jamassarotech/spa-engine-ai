import type { OfferAvailability } from "@/types/api";

const RANK: Record<OfferAvailability, number> = { in_stock: 0, preorder: 1, out_of_stock: 2 };

/**
 * True when `candidate` is a better Offer than `current`: in stock beats pre-order beats out of
 * stock, and within the same availability the lower price wins. The API orders Offers the same way.
 */
export function isBetterOffer(
  candidate: { price: number; availability: OfferAvailability },
  current: { price: number; availability: OfferAvailability },
): boolean {
  const byStock = RANK[candidate.availability] - RANK[current.availability];
  return byStock !== 0 ? byStock < 0 : candidate.price < current.price;
}
