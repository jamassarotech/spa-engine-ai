/**
 * Price tracking API (signed-in shoppers; the session token is added by the client)
 */

import { apiClient, apiGet } from "./client";
import type { PriceActivityItem, TrackedProduct } from "@/types/api";

export async function getTrackedProducts(): Promise<TrackedProduct[]> {
  const res = await apiGet<{ products: TrackedProduct[] }>("/api/tracked");
  return res.products;
}

export async function getPriceActivity(): Promise<PriceActivityItem[]> {
  const res = await apiGet<{ activity: PriceActivityItem[] }>(
    "/api/tracked/activity",
  );
  return res.activity;
}

export async function trackProduct(slug: string): Promise<void> {
  await apiClient<unknown>(`/api/tracked/${encodeURIComponent(slug)}`, {
    method: "PUT",
  });
}

export async function untrackProduct(slug: string): Promise<void> {
  await apiClient<unknown>(`/api/tracked/${encodeURIComponent(slug)}`, {
    method: "DELETE",
  });
}
