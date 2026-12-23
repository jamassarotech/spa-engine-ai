"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/utils/slugify";
import { createQuery } from "@/lib/api/queries";
import { trackSearchStart } from "@/lib/utils/analytics";

interface SearchBarProps {
  placeholder?: string;
  buttonLabel?: string;
  defaultValue?: string;
  autoFocus?: boolean;
  className?: string;
  /** Take colours from the surrounding Category theme (--cat-* variables) */
  themed?: boolean;
}

export function SearchBar({
  placeholder = "Best OLED TV under $1,500 for gaming",
  buttonLabel = "Start research",
  defaultValue = "",
  autoFocus = false,
  className = "",
  themed = false,
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!query.trim() || isLoading) return;

    const trimmedQuery = query.trim();
    const slug = slugify(trimmedQuery);

    setIsLoading(true);
    setError(null);

    // Track search start
    trackSearchStart(trimmedQuery);

    // Navigate immediately to show loading animation
    // The detail page will handle the API call
    router.push(`/q/${slug}?fresh=true`);
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit}>
        <div className={themed ? "bg-[color:var(--cat-surface)] border-[1.5px] border-[color:var(--cat-border)] rounded-full py-2.5 pr-2.5 pl-3 sm:pl-5 max-w-[760px] flex items-center gap-2 focus-within:border-[color:var(--cat-accent)] transition-colors" : "bg-background border-[1.5px] border-[#CBD5E1] rounded-full py-2.5 pr-2.5 pl-3 sm:pl-5 shadow-[0_8px_30px_rgba(15,23,42,0.08)] max-w-[760px] mx-auto flex items-center gap-2 hover:border-accent/50 focus-within:border-accent transition-colors"}>
          {/* Search Icon */}
          <div className={themed ? "pr-1 sm:pr-2 text-[color:var(--cat-muted)]" : "pr-1 sm:pr-2 text-secondary"}>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Input */}
          <input
            type="text"
            aria-label="What do you want to research?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            disabled={isLoading}
            className={`flex-1 min-w-0 text-lg outline-none bg-transparent py-2 disabled:opacity-50 ${themed ? "text-[color:var(--cat-text)] placeholder:text-[color:var(--cat-muted)]" : "text-primary placeholder:text-secondary"}`}
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!query.trim() || isLoading}
            className={`px-5 sm:px-7 py-3.5 rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold whitespace-nowrap ${themed ? "bg-[color:var(--cat-accent)] text-[color:var(--cat-on-accent)] hover:opacity-90" : "bg-accent-hover text-white hover:bg-accent"}`}
          >
            {isLoading ? "Searching..." : buttonLabel}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="max-w-3xl mx-auto mt-4 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
