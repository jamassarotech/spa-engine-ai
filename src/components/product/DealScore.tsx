import { cn } from "@/lib/utils/cn";
import type { DealScore as DealScoreData } from "@/types/api";

/**
 * Compact Deal Score for report cards. Renders nothing when there is no score.
 */
export function DealScoreBadge({ dealScore }: { dealScore: DealScoreData | null }) {
  if (!dealScore) return null;
  return (
    <span
      className="text-sm text-secondary"
      title={dealScore.explanation}
    >
      Deal Score <strong className="text-primary">{dealScore.value}</strong>
    </span>
  );
}

/**
 * Deal Score with its explanation, for the Product page.
 * Renders nothing when there is no score (missing price history or evidence).
 */
export function DealScorePanel({ dealScore }: { dealScore: DealScoreData | null }) {
  if (!dealScore) return null;
  return (
    <section
      aria-labelledby="deal-score"
      className="mb-8 border border-border rounded-xl bg-background shadow-card p-5"
    >
      <div className="flex items-center gap-4">
        <div>
          <h2 id="deal-score" className="text-xs font-bold tracking-wider text-secondary uppercase">
            Deal Score
          </h2>
          <div className="text-3xl font-extrabold text-accent">{dealScore.value}</div>
        </div>
        <p className="text-sm text-primary">
          <strong>How the Deal Score is worked out:</strong> {dealScore.explanation}
        </p>
      </div>
      <ul className="mt-4 space-y-3">
        {dealScore.components.map((c) => (
          <li key={c.key}>
            <div className="flex justify-between text-sm">
              <span className="font-medium text-primary">
                {c.label} <span className="text-secondary">({c.weight}%)</span>
              </span>
              <span className="text-secondary">{c.value}/100</span>
            </div>
            <div className="h-1.5 rounded-full bg-border-light mt-1" aria-hidden="true">
              <div
                className={cn("h-1.5 rounded-full bg-accent")}
                style={{ width: `${c.value}%` }}
              />
            </div>
            <p className="text-xs text-secondary mt-1">{c.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
