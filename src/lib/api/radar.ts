/**
 * Radar API Functions
 * Server-side data fetching for the Tech Radar page
 */

import { apiGet } from "./client";
import type { RadarEntry } from "@/types/api";

/** Live Radar Entries, newest first, optionally limited to a Category and/or Brand slug */
export async function getRadarEntries(
  filters: { category?: string; brand?: string; limit?: number } = {},
): Promise<RadarEntry[]> {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.limit) params.set("limit", String(filters.limit));
  const qs = params.toString();
  const res = await apiGet<{ entries: RadarEntry[] }>(
    `/api/radar${qs ? `?${qs}` : ""}`,
  );
  return res.entries;
}
