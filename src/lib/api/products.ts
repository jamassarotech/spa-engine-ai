/**
 * Product API Functions
 * Server-side data fetching for Product pages
 */

import { apiGet } from "./client";
import type { Product } from "@/types/api";

/**
 * Get a Product with its Offers by slug (null when it does not exist)
 * Used in: app/products/[slug]/page.tsx (Server Component)
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    return await apiGet<Product>(`/api/products/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (
      error instanceof Error &&
      "statusCode" in error &&
      error.statusCode === 404
    ) {
      return null;
    }
    throw error;
  }
}
