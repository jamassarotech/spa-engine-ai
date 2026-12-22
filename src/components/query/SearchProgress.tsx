"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { LogEntry, ProgressState } from "@/lib/search/progress";

interface SearchProgressProps {
  query: string;
  progress: ProgressState;
}

/**
 * Live view of an agentic search: step log, counts found so far and a progress bar.
 * Driven by the real events of POST /api/search/stream.
 */
export function SearchProgress({ query, progress }: SearchProgressProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const { step, maxSteps, finished } = progress;
  // The agent may stop before its step cap, so the bar only ever approaches 90% until done
  const pct = finished ? 100 : maxSteps ? Math.min(90, Math.round((step / (maxSteps + 1)) * 100)) : 4;
  const active = [...progress.log].reverse().find((e) => e.status === "active");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <p className="text-xs font-bold tracking-widest text-accent uppercase">
        Researching{step ? ` · step ${step}${maxSteps ? ` of up to ${maxSteps}` : ""}` : ""}
      </p>
      <h2 className="mt-2 text-page-title font-bold text-primary text-balance">
        {active ? active.title : "Planning the search"}
      </h2>
      <p className="mt-1 text-secondary truncate">{query}</p>

      <div
        className="mt-5 h-2 rounded bg-border-light overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Search progress"
      >
        <div className="h-2 rounded bg-accent transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-sm text-secondary">
        <span>Spend capped per search</span>
        <span>{elapsed}s elapsed</span>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-[3fr_2fr]">
        <section className="bg-background border border-border rounded-xl px-6 py-2 shadow-card" aria-live="polite">
          {progress.log.length === 0 && (
            <div className="py-4 text-secondary">Starting the agent...</div>
          )}
          {progress.log.map((entry) => (
            <LogRow key={entry.id} entry={entry} />
          ))}
        </section>

        <aside className="space-y-5">
          <div className="bg-background border border-border rounded-xl p-5 shadow-card">
            <div className="text-xs font-bold tracking-wider text-secondary uppercase">Found so far</div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <Count n={progress.reddit} label="Reddit threads" />
              <Count n={progress.youtube} label="Videos" />
              <Count n={progress.products} label="Products" />
            </div>
          </div>
          <div className="bg-accent/10 rounded-xl p-4 text-sm text-primary">
            If a source fails, you still get a report. It will say what was missing.
          </div>
        </aside>
      </div>
    </div>
  );
}

function Count({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-bold text-primary">{n}</div>
      <div className="text-xs text-secondary">{label}</div>
    </div>
  );
}

function LogRow({ entry }: { entry: LogEntry }) {
  return (
    <div className="flex gap-4 py-4 border-b border-border-light last:border-b-0 animate-fade-in">
      <div
        className={cn(
          "flex-none w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
          entry.status === "done" && "bg-success/10 text-success",
          entry.status === "warning" && "bg-warning/10 text-warning",
          entry.status === "active" && "bg-accent/10 text-accent",
        )}
        aria-hidden="true"
      >
        {entry.status === "done" ? "✓" : entry.status === "warning" ? "!" : (
          <span className="w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        )}
      </div>
      <div className="min-w-0">
        <div className="font-semibold text-primary">{entry.title}</div>
        <div className="mt-0.5 text-sm text-secondary break-words">{entry.detail}</div>
      </div>
    </div>
  );
}
