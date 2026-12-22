import type { SearchProgressEvent } from "@/types/api";

export type LogStatus = "active" | "done" | "warning";

export interface LogEntry {
  id: string;
  title: string;
  detail: string;
  status: LogStatus;
}

export interface ProgressState {
  log: LogEntry[];
  step: number;
  maxSteps: number;
  youtube: number;
  reddit: number;
  products: number;
  finished: boolean;
}

export const initialProgress: ProgressState = {
  log: [],
  step: 0,
  maxSteps: 0,
  youtube: 0,
  reddit: 0,
  products: 0,
  finished: false,
};

const TOOL_LABELS: Record<string, string> = {
  search_youtube: "Watching reviews on YouTube",
  search_reddit: "Reading Reddit threads",
  resolve_product: "Identifying the Product",
  lookup_offers: "Finding the Vendors",
};

function settle(log: LogEntry[]): LogEntry[] {
  return log.map((e) => (e.status === "active" ? { ...e, status: "done" } : e));
}

/** Folds one streamed agent event into the progress view state. */
export function reduceProgress(
  state: ProgressState,
  event: SearchProgressEvent,
): ProgressState {
  switch (event.type) {
    case "started":
      return {
        ...state,
        maxSteps: event.maxSteps,
        log: [
          ...settle(state.log),
          {
            id: "started",
            title: "Planned the search",
            detail: `Up to ${event.maxSteps} steps, spend capped per search.`,
            status: "done",
          },
        ],
      };
    case "step":
      return { ...state, step: event.step, maxSteps: event.maxSteps };
    case "tool_call": {
      const query = event.arguments.query ?? event.arguments.name;
      return {
        ...state,
        log: [
          ...state.log,
          {
            id: `${event.step}:${event.tool}`,
            title: TOOL_LABELS[event.tool] ?? event.tool,
            detail: typeof query === "string" ? `"${query}"` : "Working...",
            status: "active",
          },
        ],
      };
    }
    case "tool_result":
      return {
        ...state,
        log: state.log.map((e) =>
          e.id === `${event.step}:${event.tool}`
            ? {
                ...e,
                detail: event.summary || e.detail,
                status: event.ok ? "done" : "warning",
              }
            : e,
        ),
      };
    case "evidence":
      return { ...state, youtube: event.youtube, reddit: event.reddit };
    case "thin_evidence":
      return {
        ...state,
        log: [
          ...settle(state.log),
          {
            id: "thin",
            title: "Looking for more evidence",
            detail: `Only ${event.sourceCount} sources so far, the agent searches again.`,
            status: "active",
          },
        ],
      };
    case "stopped":
      return {
        ...state,
        log: [
          ...settle(state.log),
          {
            id: "stopped",
            title: "Stopped gathering early",
            detail: event.note || "A search limit was reached. The report uses what was found.",
            status: "warning",
          },
        ],
      };
    case "verification":
      return {
        ...state,
        log: [
          ...settle(state.log),
          {
            id: "verification",
            title: "Checked its own conclusions",
            detail:
              event.status === "checked"
                ? `${event.checked} claims checked, ${event.dropped} dropped for lack of evidence.`
                : "Claim checking was unavailable for this report.",
            status: event.status === "checked" ? "done" : "warning",
          },
        ],
      };
    case "products":
      return {
        ...state,
        products: event.count,
        log: [
          ...settle(state.log),
          {
            id: "products",
            title: event.count === 1 ? "Found 1 Product" : `Found ${event.count} Products`,
            detail: "Prices read just now.",
            status: "done",
          },
        ],
      };
    case "completed":
      return {
        ...state,
        finished: true,
        log: [
          ...settle(state.log),
          {
            id: "completed",
            title: "Wrote the report",
            detail: event.cached
              ? "Found a recent saved report."
              : "Verdict, pros, cons and the best price for each pick.",
            status: "done",
          },
        ],
      };
    default:
      return state;
  }
}
