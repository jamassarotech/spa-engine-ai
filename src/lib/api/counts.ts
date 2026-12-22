/**
 * Counts API Function
 * Figures counted from stored data, for the home page
 */

import { apiGet } from "./client";
import type { SiteCounts } from "@/types/api";

export async function getCounts(): Promise<SiteCounts> {
  return apiGet<SiteCounts>("/api/counts");
}
