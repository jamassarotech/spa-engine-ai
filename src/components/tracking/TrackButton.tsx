"use client";

import Link from "next/link";
import { useSignInHref } from "@/components/auth/useSignInHref";
import { useAuthGatedToggle } from "@/components/shared/useAuthGatedToggle";
import {
  getTrackedProducts,
  trackProduct,
  untrackProduct,
} from "@/lib/api/tracking";

/** "Track this price" for a Product. Anonymous shoppers are asked to sign in first. */
export function TrackButton({ slug }: { slug: string }) {
  const { user, isLoading, active, pending, error, toggle } = useAuthGatedToggle({
    resource: slug,
    load: async () => (await getTrackedProducts()).some((p) => p.slug === slug),
    set: (next) => (next ? trackProduct(slug) : untrackProduct(slug)),
    errorMessage: "Something went wrong. Please try again.",
  });

  const signInHref = useSignInHref();

  if (isLoading) return <span className="h-10 inline-block" aria-hidden="true" />;

  if (!user) {
    return (
      <p className="text-sm text-secondary">
        <Link
          href={signInHref}
          className="font-medium text-accent hover:text-accent-hover"
        >
          Sign in to track this price
        </Link>{" "}
        and we will email you when it drops.
      </p>
    );
  }

  const tracking = active === true;
  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending || active === null}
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
