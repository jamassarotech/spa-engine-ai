import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/lib/api/categories";
import { getRadarEntries } from "@/lib/api/radar";
import { MostViewed } from "@/components/category/MostViewed";
import { LatestRadar } from "@/components/category/LatestRadar";
import { Header } from "@/components/layout/Header";
import { FilterPills } from "@/components/category/FilterPills";
import { StarterQuestions } from "@/components/category/StarterQuestions";
import { getCategoryTheme, themeStyle } from "@/lib/categoryThemes";
import { JsonLd } from "@/lib/utils/jsonLd";

interface PageProps {
  params: { slug: string };
  searchParams: { brand?: string; type?: string };
}

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://spa-engine-ai.vercel.app";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const category = await getCategoryBySlug(params.slug);
  if (!category) return { title: "Category Not Found" };

  const title = `${category.name}: research, prices and Offers`;
  const description = `Browse ${category.name} Products by Brand${
    category.productTypes.length > 1 ? " and product type" : ""
  }, with researched verdicts and prices from several Vendors.`;
  const url = `${baseUrl}/categories/${category.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { card: "summary_large_image", title, description },
  };
}

const first = (v: string | string[] | undefined) =>
  typeof v === "string" && v ? v : undefined;

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps) {
  const brand = first(searchParams.brand);
  const type = first(searchParams.type);
  const category = await getCategoryBySlug(params.slug, { brand, type });
  if (!category) notFound();
  // The radar block is optional: a Radar outage must not break the Category page
  const radarEntries = await getRadarEntries({
    category: category.slug,
    limit: 3,
  }).catch(() => []);

  const href = (next: { brand?: string; type?: string }) => {
    const qs = new URLSearchParams();
    if (next.brand) qs.set("brand", next.brand);
    if (next.type) qs.set("type", next.type);
    const s = qs.toString();
    return `/categories/${category.slug}${s ? `?${s}` : ""}`;
  };

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    url: `${baseUrl}/categories/${category.slug}`,
  };
  const filtered = Boolean(brand || type);
  const theme = getCategoryTheme(category.slug);

  return (
    <>
      <Header minimal theme={theme} />
      <main
        id="main-content"
        data-category-theme={category.slug}
        style={{ ...themeStyle(theme), background: "var(--cat-bg)" }}
        className="min-h-screen py-8 text-[color:var(--cat-text)]"
      >
        <JsonLd data={schema} />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-8 h-72 -z-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, var(--cat-glow), transparent 70%)",
            }}
          />
          <div className="relative">
            <Link
              href="/"
              className="text-sm text-[color:var(--cat-muted)] hover:text-[color:var(--cat-text)]"
            >
              &larr; Back to search
            </Link>
            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-[color:var(--cat-accent)]">
              {theme.eyebrow}
            </p>
            <h1 className="text-page-title font-bold mt-2 mb-2">
              {category.name}
            </h1>
            <p className="text-[color:var(--cat-muted)] mb-8">
              Products in {category.name}, filtered by Brand
              {category.productTypes.length > 1 ? " and product type" : ""}.
            </p>

            <StarterQuestions questions={category.starterQuestions ?? []} />

            <div className="space-y-4 mb-8">
              <FilterPills
                label="Brand"
                allHref={href({ type })}
                active={brand}
                options={category.brands.map((b) => ({
                  name: b.name,
                  slug: b.slug,
                  href: href({ brand: b.slug, type }),
                }))}
              />
              {category.productTypes.length > 1 && (
                <FilterPills
                  label="Type"
                  allHref={href({ brand })}
                  active={type}
                  options={category.productTypes.map((t) => ({
                    name: t.name,
                    slug: t.slug,
                    href: href({ brand, type: t.slug }),
                  }))}
                />
              )}
            </div>

            {category.products.length === 0 ? (
              <div className="border border-[color:var(--cat-border)] rounded-xl p-8 text-center text-[color:var(--cat-muted)] bg-[color:var(--cat-surface)]">
                {filtered
                  ? "No Products match these filters yet."
                  : `No ${category.name} Products yet. Search for one and it will appear here.`}
                {filtered && (
                  <div className="mt-3">
                    <Link
                      href={href({})}
                      className="text-[color:var(--cat-accent)] hover:underline font-medium"
                    >
                      Clear filters
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {category.products.map((product) => (
                  <li key={product.slug}>
                    <Link
                      href={`/products/${product.slug}`}
                      className="block h-full bg-[color:var(--cat-surface)] border border-[color:var(--cat-border)] rounded-xl p-5 shadow-card hover:bg-[color:var(--cat-surface-hover)] hover:border-[color:var(--cat-accent)] transition-smooth"
                    >
                      {product.brand && (
                        <span className="block text-xs font-semibold uppercase tracking-wide text-[color:var(--cat-accent)]">
                          {product.brand}
                        </span>
                      )}
                      <span className="block mt-1 text-lg font-bold text-[color:var(--cat-text)]">
                        {product.name}
                      </span>
                      {product.productType && (
                        <span className="block mt-2 text-sm text-[color:var(--cat-muted)]">
                          {product.productType}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <MostViewed
              categoryName={category.name}
              products={category.mostViewed ?? []}
            />

            <LatestRadar
              categoryName={category.name}
              categorySlug={category.slug}
              entries={radarEntries}
            />
          </div>
        </div>
      </main>
    </>
  );
}
