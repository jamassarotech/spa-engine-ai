/**
 * Saved Research API Functions
 * Signed-in shoppers only: the session token is added by the client.
 */

import { apiDelete, apiGet, apiPost } from "./client";
import type { SavedItem, SavedItemType } from "@/types/api";

export async function listSaved(): Promise<SavedItem[]> {
  const res = await apiGet<{ items: SavedItem[] }>("/api/saved");
  return res.items;
}

export async function saveItem(type: SavedItemType, slug: string): Promise<void> {
  await apiPost<unknown>("/api/saved", { type, slug });
}

export async function unsaveItem(type: SavedItemType, slug: string): Promise<void> {
  await apiDelete(
    `/api/saved/${type}/${encodeURIComponent(slug)}`,
  );
}

/** The page a saved item opens. */
export function savedItemHref(item: Pick<SavedItem, "type" | "slug">): string {
  return item.type === "report" ? `/q/${item.slug}` : `/products/${item.slug}`;
}
