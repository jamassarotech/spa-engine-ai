/**
 * Streamed search: POST /api/search/stream answers with Server-Sent Events.
 * Uses fetch + a stream reader (not EventSource) so the JSON body, the session
 * Authorization header and the CORS allowlist work as for every other call.
 */

import { API_BASE_URL } from "@/lib/constants/api";
import { getSessionToken } from "@/lib/auth/session";
import type {
  QueryResult,
  SearchProgressEvent,
  SearchStreamErrorBody,
} from "@/types/api";

export class SearchStreamError extends Error {
  status: number;
  code?: string;
  period?: "daily" | "monthly";

  constructor(message: string, status: number, code?: string, period?: "daily" | "monthly") {
    super(message);
    this.name = "SearchStreamError";
    this.status = status;
    this.code = code;
    this.period = period;
  }
}

interface RawEvent {
  event: string;
  data: string;
}

/** Splits an SSE text buffer into complete events; returns the unfinished rest. */
export function parseSSE(buffer: string): { events: RawEvent[]; rest: string } {
  const blocks = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = blocks.pop() ?? "";
  const events: RawEvent[] = [];
  for (const block of blocks) {
    let event = "message";
    const data: string[] = [];
    for (const line of block.split("\n")) {
      if (line.startsWith(":")) continue; // comment / keep-alive
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
    }
    if (data.length) events.push({ event, data: data.join("\n") });
  }
  return { events, rest };
}

/**
 * Runs a search and reports progress; resolves with the full Research Report.
 * Rejects with SearchStreamError (carrying the API's `code`, e.g. "budget_exceeded").
 */
export async function streamSearch(
  query: string,
  userId: string | undefined,
  onProgress: (event: SearchProgressEvent) => void,
  signal?: AbortSignal,
): Promise<QueryResult> {
  const token = getSessionToken();
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/search/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify(userId ? { query, userId } : { query }),
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new SearchStreamError("Could not reach the server. Please try again.", 0);
  }

  if (!response.ok || !response.body) {
    let message = "Search failed";
    try {
      const body = await response.json();
      message = body.message || body.error || message;
    } catch {
      /* not JSON */
    }
    throw new SearchStreamError(message, response.status);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let report: QueryResult | null = null;

  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const { events, rest } = parseSSE(done ? buffer + "\n\n" : buffer);
    buffer = rest;

    for (const { event, data } of events) {
      let payload: unknown;
      try {
        payload = JSON.parse(data);
      } catch {
        continue;
      }
      if (event === "report") {
        report = payload as QueryResult;
      } else if (event === "error") {
        const err = payload as SearchStreamErrorBody;
        throw new SearchStreamError(err.message, err.status, err.code, err.period);
      } else {
        onProgress(payload as SearchProgressEvent);
      }
    }
    if (done) break;
  }

  if (!report) {
    throw new SearchStreamError("The search ended before the report was ready. Please try again.", 0);
  }
  return report;
}
