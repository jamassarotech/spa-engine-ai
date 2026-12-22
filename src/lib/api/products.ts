/**
 * Product API Functions
 * Server-side data fetching for Product pages
 */

import { apiGet } from "./client";
import type { PriceHistory, Product, ProductEvidence } from "@/types/api";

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

/**
 * Price history of a Product (null when it does not exist).
 * Used in: app/products/[slug]/page.tsx (Server Component)
 */
export async function getPriceHistory(slug: string): Promise<PriceHistory | null> {
  try {
    return await apiGet<PriceHistory>(
      `/api/products/${encodeURIComponent(slug)}/price-history`,
    );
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

/**
 * What reviewers and the community say about a Product, from its Research Reports
 * (null when the Product does not exist).
 * Used in: app/products/[slug]/page.tsx (Server Component)
 */
export async function getProductEvidence(slug: string): Promise<ProductEvidence | null> {
  try {
    return await apiGet<ProductEvidence>(
      `/api/products/${encodeURIComponent(slug)}/evidence`,
    );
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
