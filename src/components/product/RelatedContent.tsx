import Link from "next/link";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import { safeHttpUrl } from "@/lib/utils/safeUrl";
import type { RelatedContent as RelatedContentData } from "@/types/api";

/**
 * Related Products, Research Reports and Radar Entries of a Product.
 * Renders nothing when there is nothing related.
 */
export function RelatedContent({ related }: { related?: RelatedContentData }) {
  if (!related) return null;
  const { products, reports, radarEntries } = related;
  if (products.length === 0 && reports.length === 0 && radarEntries.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="related-heading" className="mt-10">
      <h2 id="related-heading" className="text-section-title font-bold text-primary mb-4">
        Keep exploring
      </h2>

      {products.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-secondary mb-2">Related Products</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {products.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/products/${p.slug}`}
                  className="block border border-border rounded-xl bg-background p-4 shadow-card hover:shadow-card-hover transition-smooth"
                >
                  <span className="font-medium text-primary">{p.name}</span>
                  {(p.brand || p.category) && (
                    <span className="block text-sm text-secondary mt-1">
                      {[p.brand?.name, p.category?.name].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {reports.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-medium text-secondary mb-2">Research Reports</h3>
          <ul className="space-y-2">
            {reports.map((r) => (
              <li key={r.slug}>
                <Link href={`/q/${r.slug}`} className="text-accent hover:text-accent-hover underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {radarEntries.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-secondary mb-2">On the Tech Radar</h3>
          <ul className="space-y-3">
            {radarEntries.map((e) => {
              const href = safeHttpUrl(e.sourceUrl);
              return (
                <li key={e.id} className="border border-border rounded-xl bg-background p-4">
                  <p className="font-medium text-primary">{e.title}</p>
                  <p className="text-sm text-secondary mt-1">{e.summary}</p>
                  <p className="text-xs text-secondary mt-2">
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-accent hover:text-accent-hover underline">
                        {e.sourcePortal}
                      </a>
                    ) : (
                      e.sourcePortal
                    )}
                    {" · "}
                    {formatRelativeTime(e.publishedAt)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
