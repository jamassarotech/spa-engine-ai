import { Metadata } from "next";
import Link from "next/link";
import { getRadarEntries } from "@/lib/api/radar";
import { getCategories } from "@/lib/api/categories";
import { Header } from "@/components/layout/Header";
import { FilterPills } from "@/components/category/FilterPills";
import { EmptyState } from "@/components/ui/EmptyState";
import { ReportProblem } from "@/components/shared/ReportProblem";
import { formatDate } from "@/lib/utils/formatDate";

interface PageProps {
  searchParams: { category?: string };
}

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://spa-engine-ai.vercel.app";

export const metadata: Metadata = {
  title: "Tech Radar: new and upcoming technology",
  description:
    "New and upcoming technology by Category, each entry citing the portal it came from.",
  alternates: { canonical: `${baseUrl}/radar` },
};

const first = (v: string | string[] | undefined) =>
  typeof v === "string" && v ? v : undefined;

export default async function RadarPage({ searchParams }: PageProps) {
  const categorySlug = first(searchParams.category);
  const [categories, entries] = await Promise.all([
    getCategories(),
    getRadarEntries({ category: categorySlug }),
  ]);

  return (
    <>
      <Header minimal />
      <main id="main-content" className="min-h-screen bg-background py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-page-title font-bold text-primary mb-2">
            Tech Radar
          </h1>
          <p className="text-secondary mb-8">
            New and upcoming technology, newest first. Every entry cites its
            source.
          </p>

          <div className="mb-8">
            <FilterPills
              label="Category"
              allHref="/radar"
              active={categorySlug}
              options={categories.map((c) => ({
                name: c.name,
                slug: c.slug,
                href: `/radar?category=${encodeURIComponent(c.slug)}`,
              }))}
            />
          </div>

          {entries.length === 0 ? (
            <EmptyState
              title="Nothing on the radar yet"
              message="No entries match this Category right now. Check back soon."
            />
          ) : (
            <ul className="space-y-4">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="bg-background border border-border rounded-xl p-6 shadow-card"
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm text-secondary mb-2">
                    <span className="px-2 py-0.5 bg-accent/10 text-accent font-medium rounded-full">
                      {entry.category.name}
                    </span>
                    {entry.brand && <span>{entry.brand.name}</span>}
                    <time dateTime={entry.publishedAt} className="ml-auto">
                      {formatDate(entry.publishedAt)}
                    </time>
                  </div>
                  <h2 className="text-lg font-semibold text-primary mb-2">
                    {entry.title}
                  </h2>
                  <p className="text-primary/90">{entry.summary}</p>
                  {entry.quote && (
                    <blockquote className="mt-3 border-l-4 border-accent pl-4 text-secondary italic">
                      &ldquo;{entry.quote}&rdquo;
                    </blockquote>
                  )}
                  <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                    <p className="text-sm text-secondary">
                      {entry.sources.length > 1 ? "Sources:" : "Source:"}{" "}
                      {entry.sources.map((source, i) => (
                        <span key={source.url}>
                          {i > 0 && ", "}
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-accent hover:underline"
                          >
                            {source.portal}
                          </a>
                        </span>
                      ))}
                    </p>
                    <ReportProblem entryId={entry.id} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-8 text-sm text-secondary">
            <Link href="/" className="hover:text-primary">
              &larr; Back to search
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
