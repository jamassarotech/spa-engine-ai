"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { streamSearch, SearchStreamError } from "@/lib/api/searchStream";
import { initialProgress, reduceProgress, type ProgressState } from "@/lib/search/progress";
import { deslugify } from "@/lib/utils/slugify";
import { getUserId } from "@/lib/utils/userId";
import { trackSearchComplete, trackError } from "@/lib/utils/analytics";
import { SearchProgress } from "./SearchProgress";
import { QueryHeader } from "./QueryHeader";
import { SaveButton } from "@/components/saved/SaveButton";
import { TrustIndicator } from "@/components/shared/TrustIndicator";
import { QuickVerdict } from "./QuickVerdict";
import { ProsList } from "./ProsList";
import { ConsList } from "./ConsList";
import { WarningsList } from "./WarningsList";
import { QuotesSection } from "./QuotesSection";
import { SourcesSection } from "./SourcesSection";
import type { QueryResult } from "@/types/api";
import { ProductPicks } from "./ProductPicks";

interface QueryPageClientProps {
  slug: string;
  initialData?: QueryResult | null;
}

const BUDGET_MESSAGE =
  "We have reached today's research limit, so we can't start new research right now. Reports we already have still work. Please try again later.";

export function QueryPageClient({ slug, initialData }: QueryPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isFreshSearch = searchParams.get("fresh") === "true";

  const [data, setData] = useState<QueryResult | null>(initialData || null);
  const [isLoading, setIsLoading] = useState(isFreshSearch && !initialData);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressState>(initialProgress);

  useEffect(() => {
    // A fresh search streams real progress from the API, then shows the report
    if (!isFreshSearch || data) return;

    const startTime = Date.now();
    const queryText = deslugify(slug);
    const controller = new AbortController();
    setIsLoading(true);
    setProgress(initialProgress);

    streamSearch(
      queryText,
      getUserId(),
      (event) => setProgress((prev) => reduceProgress(prev, event)),
      controller.signal,
    )
      .then((result) => {
        setData(result);
        setIsLoading(false);
        trackSearchComplete(queryText, Date.now() - startTime);
        // Remove the 'fresh' param from URL after data is loaded
        router.replace(`/q/${slug}`, { scroll: false });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const budget = err instanceof SearchStreamError && err.code === "budget_exceeded";
        const errorMessage = budget
          ? BUDGET_MESSAGE
          : err instanceof Error
            ? err.message
            : "Failed to fetch search results";
        setError(errorMessage);
        setErrorCode(budget ? "budget_exceeded" : null);
        setIsLoading(false);
        trackError(errorMessage, { slug, query: queryText });
      });

    return () => controller.abort();
  }, [isFreshSearch, data, slug, router]);

  // Show live progress for fresh searches
  if (isLoading) {
    return <SearchProgress query={deslugify(slug)} progress={progress} />;
  }

  // Show error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] py-12">
        <div className="max-w-md w-full space-y-4 text-center">
          <div className="text-6xl">{errorCode === "budget_exceeded" ? "⏳" : "⚠️"}</div>
          <h2 className="text-2xl font-semibold text-primary">
            {errorCode === "budget_exceeded"
              ? "Research limit reached"
              : "Something went wrong"}
          </h2>
          <p className="text-secondary">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="bg-accent text-white px-6 py-3 rounded-xl hover:bg-accent/90 transition-colors font-medium"
          >
            Back to Search
          </button>
        </div>
      </div>
    );
  }

  // Show results
  if (!data) {
    return null;
  }

  const {
    summary,
    metadata,
    pros,
    cons,
    warnings,
    quotes,
    sources,
    products,
  } = data;
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Save / unsave */}
      <div className="flex justify-end mb-4">
        <SaveButton type="report" slug={slug} />
      </div>

      {/* Query Header */}
      <QueryHeader
        title={summary.title}
        lastUpdated={metadata.lastUpdated}
        confidence={metadata.confidence}
        sourceCount={metadata.sourceCount}
      />

      {/* Verdict, with the confidence it rests on */}
      <div className="mb-12 grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <QuickVerdict verdict={summary.verdict} />
        <div className="rounded-2xl border border-border bg-background p-6 shadow-card flex flex-col justify-center">
          <TrustIndicator confidence={metadata.confidence} />
          <p className="mt-2 text-sm text-secondary">
            confidence, {metadata.sourceCount} {metadata.sourceCount === 1 ? "source" : "sources"}
          </p>
        </div>
      </div>

      {/* Where to buy */}
      <ProductPicks products={products} />

      {/* Pros, Cons, Warnings side by side */}
      <div className="mb-12 grid gap-5 lg:grid-cols-3">
        <ProsList pros={pros} />
        <ConsList cons={cons} />
        <WarningsList warnings={warnings} />
      </div>

      {/* Quotes */}
      <QuotesSection quotes={quotes} />

      {/* Sources */}
      <SourcesSection
        youtubeData={sources.youtube}
        redditData={sources.reddit}
      />
    </div>
  );
}
