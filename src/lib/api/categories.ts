/**
 * Category API Functions
 * Server-side data fetching for Category pages and the home page tiles
 */

import { apiGet } from "./client";
import type { Category, CategoryWithProducts } from "@/types/api";

/** All Categories (TVs, Tech, Video Games) */
export async function getCategories(): Promise<Category[]> {
  return apiGet<Category[]>("/api/categories");
}

/**
 * A Category with its Products, optionally filtered by Brand and product type slug
 * (null when the Category does not exist)
 */
export async function getCategoryBySlug(
  slug: string,
  filters: { brand?: string; type?: string } = {},
): Promise<CategoryWithProducts | null> {
  const params = new URLSearchParams();
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.type) params.set("type", filters.type);
  const qs = params.toString();
  try {
    return await apiGet<CategoryWithProducts>(
      `/api/categories/${encodeURIComponent(slug)}${qs ? `?${qs}` : ""}`,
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
