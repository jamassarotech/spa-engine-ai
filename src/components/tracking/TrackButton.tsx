"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import {
  getTrackedProducts,
  trackProduct,
  untrackProduct,
} from "@/lib/api/tracking";

type Status = "loading" | "tracking" | "not-tracking";

/** "Track this price" for a Product. Anonymous shoppers are asked to sign in first. */
export function TrackButton({ slug }: { slug: string }) {
  const { user, isLoading } = useAuth();
  const [status, setStatus] = useState<Status>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getTrackedProducts()
      .then((products) => {
        if (!cancelled)
          setStatus(
            products.some((p) => p.slug === slug) ? "tracking" : "not-tracking",
          );
      })
      .catch(() => {
        if (!cancelled) setStatus("not-tracking");
      });
    return () => {
      cancelled = true;
    };
  }, [user, slug]);

  if (isLoading) return <span className="h-10 inline-block" aria-hidden="true" />;

  if (!user) {
    return (
      <p className="text-sm text-secondary">
        <Link
          href="/auth/signin"
          className="font-medium text-accent hover:text-accent-hover"
        >
          Sign in to track this price
        </Link>{" "}
        and we will email you when it drops.
      </p>
    );
  }

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      if (status === "tracking") {
        await untrackProduct(slug);
        setStatus("not-tracking");
      } else {
        await trackProduct(slug);
        setStatus("tracking");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const tracking = status === "tracking";
  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={busy || status === "loading"}
        aria-pressed={tracking}
        className={
          tracking
            ? "px-4 py-2 rounded-lg border border-border text-primary font-medium hover:bg-subtle disabled:opacity-60 transition-colors"
            : "px-4 py-2 rounded-lg bg-accent text-white font-medium hover:bg-accent-hover disabled:opacity-60 transition-colors"
        }
      >
        {tracking ? "Tracking this price (stop)" : "Track this price"}
      </button>
      {tracking && (
        <p className="text-sm text-secondary mt-2">
          We will email you when the best price drops.{" "}
          <Link href="/tracked" className="text-accent hover:text-accent-hover">
            See price activity
          </Link>
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger mt-2">
          {error}
        </p>
      )}
    </div>
  );
}
