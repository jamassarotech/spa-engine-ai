/**
 * Radar API Functions
 * Server-side data fetching for the Tech Radar page
 */

import { apiGet, apiPost } from "./client";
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

/** Report a problem with an entry (no sign-in). The entry is hidden until someone checks it. */
export async function reportRadarEntry(
  id: number,
  reason: string,
): Promise<void> {
  await apiPost<{ reported: boolean }>(`/api/radar/${id}/report`, { reason });
}
