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
  searchParams: { category?: string; brand?: string };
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
  const brandSlug = first(searchParams.brand);
  const [categories, entries] = await Promise.all([
    getCategories(),
    getRadarEntries({ category: categorySlug, brand: brandSlug }),
  ]);

  // Brand options follow the chosen Category (all Categories' Brands, once each, otherwise)
  const brandOptions = new Map<string, string>();
  for (const c of categories) {
    if (categorySlug && c.slug !== categorySlug) continue;
    for (const b of c.brands) brandOptions.set(b.slug, b.name);
  }
  const portals = Array.from(new Set(entries.flatMap((e) => e.sources.map((src) => src.portal)))).sort();
  const href = (next: { category?: string; brand?: string }) => {
    const qs = new URLSearchParams();
    if (next.category) qs.set("category", next.category);
    if (next.brand) qs.set("brand", next.brand);
    const q = qs.toString();
    return `/radar${q ? `?${q}` : ""}`;
  };

  return (
    <>
      <Header minimal />
      <main id="main-content" className="min-h-screen bg-background py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-accent-hover">
            Tech Radar
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-primary mb-2">
            What&apos;s coming, before you buy.
          </h1>
          <p className="text-secondary mb-8 max-w-2xl">
            New and upcoming technology from trusted portals, summarised by our
            agent, newest first. Every entry links to its source.
          </p>

          <div className="mb-8 space-y-4">
            <FilterPills
              label="Category"
              allHref={href({ brand: brandSlug })}
              active={categorySlug}
              options={categories.map((c) => ({
                name: c.name,
                slug: c.slug,
                href: href({ category: c.slug, brand: brandSlug }),
              }))}
            />
            <FilterPills
              label="Brand"
              allHref={href({ category: categorySlug })}
              active={brandSlug}
              options={Array.from(brandOptions, ([slug, name]) => ({
                name,
                slug,
                href: href({ category: categorySlug, brand: slug }),
              }))}
            />
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] items-start">
          <div>
          {entries.length === 0 ? (
            <EmptyState
              title="Nothing on the radar yet"
              message="No entries match these filters right now. Check back soon."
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
                  {entry.relatedProducts.length > 0 && (
                    <p className="mt-4 text-sm text-secondary">
                      Related Products:{" "}
                      {entry.relatedProducts.map((p, i) => (
                        <span key={p.slug}>
                          {i > 0 && ", "}
                          <Link
                            href={`/products/${p.slug}`}
                            className="font-medium text-accent hover:underline"
                          >
                            {p.name}
                          </Link>
                        </span>
                      ))}
                    </p>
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
          </div>
          <aside className="space-y-5 lg:sticky lg:top-6">
            <section aria-labelledby="how-entries" className="rounded-2xl border border-border bg-background p-5 shadow-card">
              <h2 id="how-entries" className="text-xs font-bold uppercase tracking-wider text-secondary">
                How entries are made
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-primary">
                <li>The agent reads approved portals through their feeds.</li>
                <li>It summarises what the source says and adds nothing.</li>
                <li>Quotes are exact. Anything it can&apos;t verify is dropped.</li>
                <li>Entries are published automatically. If one looks wrong, report it and it&apos;s hidden until checked.</li>
              </ol>
            </section>
            {portals.length > 0 && (
              <section aria-labelledby="portals" className="rounded-2xl border border-border bg-background p-5 shadow-card">
                <h2 id="portals" className="text-xs font-bold uppercase tracking-wider text-secondary">
                  Portals on this page
                </h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {portals.map((portal) => (
                    <li key={portal} className="rounded-full bg-[#E6ECFA] px-3 py-1 text-xs font-medium text-[#1E293B]">
                      {portal}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p className="rounded-xl bg-[#E6ECFA] p-4 text-sm text-[#1E293B]">
              Radar entries link to Products when we have them, so news turns
              into shopping.
            </p>
          </aside>
          </div>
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
