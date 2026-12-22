"use client";

import Link from "next/link";
import { useSignInHref } from "@/components/auth/useSignInHref";
import { useAuthGatedToggle } from "@/components/shared/useAuthGatedToggle";
import { listSaved, saveItem, unsaveItem } from "@/lib/api/saved";
import { cn } from "@/lib/utils/cn";
import type { SavedItemType } from "@/types/api";

interface SaveButtonProps {
  type: SavedItemType;
  slug: string;
  className?: string;
}

/** Save / unsave a Research Report or Product. Anonymous shoppers are sent to sign in. */
export function SaveButton({ type, slug, className }: SaveButtonProps) {
  const { user, isLoading, active: saved, pending, error, toggle } = useAuthGatedToggle({
    resource: `${type}:${slug}`,
    load: async () => (await listSaved()).some((i) => i.type === type && i.slug === slug),
    set: (next) => (next ? saveItem(type, slug) : unsaveItem(type, slug)),
    errorMessage: "Could not update. Try again.",
  });

  const signInHref = useSignInHref();
  const base =
    "inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors";

  if (isLoading) return <span className="h-9 w-24" aria-hidden="true" />;

  if (!user) {
    return (
      <Link
        href={signInHref}
        className={cn(base, "border-border text-primary hover:border-accent hover:text-accent", className)}
      >
        Sign in to save
      </Link>
    );
  }

  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={toggle}
        disabled={pending || saved === null}
        aria-pressed={saved === true}
        className={cn(
          base,
          saved
            ? "border-accent bg-accent/10 text-accent"
            : "border-border text-primary hover:border-accent hover:text-accent",
          "disabled:opacity-60",
          className,
        )}
      >
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3h14v18l-7-4-7 4V3z" />
        </svg>
        {saved ? "Saved" : "Save"}
      </button>
      {error && (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
