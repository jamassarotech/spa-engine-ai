"use client";

import { useState } from "react";
import { reportRadarEntry } from "@/lib/api/radar";

type Step = "idle" | "confirm" | "sending" | "done";

const REASONS = [
  "The summary is wrong",
  "The source does not say this",
  "Broken or wrong link",
  "Other",
];

/** "Report a problem" for a Radar Entry: no sign-in, small confirm, hides the entry until checked. */
export function ReportProblem({ entryId }: { entryId: number }) {
  const [step, setStep] = useState<Step>("idle");
  const [reason, setReason] = useState(REASONS[0]);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setStep("sending");
    setError(null);
    try {
      await reportRadarEntry(entryId, reason);
      setStep("done");
    } catch {
      setError("Could not send the report. Please try again.");
      setStep("confirm");
    }
  }

  if (step === "done") {
    return (
      <p role="status" className="text-sm text-secondary">
        Thanks. This entry is hidden until we have checked it.
      </p>
    );
  }

  if (step === "idle") {
    return (
      <button
        type="button"
        onClick={() => setStep("confirm")}
        className="text-sm text-secondary hover:text-primary underline"
      >
        Report a problem
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <label className="sr-only" htmlFor={`report-reason-${entryId}`}>
        What is wrong?
      </label>
      <select
        id={`report-reason-${entryId}`}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        disabled={step === "sending"}
        className="border border-border rounded-lg bg-background px-2 py-1 text-primary"
      >
        {REASONS.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <button
        type="button"
        onClick={submit}
        disabled={step === "sending"}
        className="px-3 py-1 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-60"
      >
        {step === "sending" ? "Sending..." : "Report and hide"}
      </button>
      <button
        type="button"
        onClick={() => setStep("idle")}
        disabled={step === "sending"}
        className="text-secondary hover:text-primary"
      >
        Cancel
      </button>
      {error && (
        <span role="alert" className="text-danger w-full">
          {error}
        </span>
      )}
    </div>
  );
}
