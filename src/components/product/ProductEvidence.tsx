import Link from "next/link";
import { safeHttpUrl } from "@/lib/utils/safeUrl";
import { slugify } from "@/lib/utils/slugify";
import { formatLastUpdated } from "@/lib/utils/formatDate";
import type { ProductEvidence as ProductEvidenceData } from "@/types/api";

const SEVERITY_LABEL = { high: "High", medium: "Medium", low: "Low" } as const;

function Claims({
  title,
  claims,
  tone,
}: {
  title: string;
  claims: ProductEvidenceData["pros"];
  tone: string;
}) {
  if (claims.length === 0) return null;
  return (
    <div>
      <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${tone}`}>{title}</h3>
      <ul className="space-y-2">
        {claims.map((claim) => {
          const sources = claim.sources
            .map((url) => ({ url, href: safeHttpUrl(url) }))
            .filter((s): s is { url: string; href: string } => s.href !== null);
          return (
            <li key={claim.point} className="text-sm text-primary">
              {claim.point}
              {sources.map((s, i) => (
                <a
                  key={s.url}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="ml-1 text-xs text-accent hover:underline"
                >
                  [source{sources.length > 1 ? ` ${i + 1}` : ""}]
                </a>
              ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * What reviewers and the community say about a Product. Everything here comes from the
 * Research Report that covers the Product; each claim links to its source.
 */
export function ProductEvidence({ evidence }: { evidence: ProductEvidenceData | null }) {
  // The Product page still works when the evidence could not be read
  if (!evidence) return null;

  if (!evidence.researched || !evidence.report) {
    return (
      <section
        aria-labelledby="product-evidence"
        className="mb-8 border border-border rounded-xl bg-subtle p-5"
      >
        <h2 id="product-evidence" className="text-section-title font-bold text-primary mb-2">
          What reviewers say
        </h2>
        <p className="text-sm text-secondary mb-4">
          We have not researched {evidence.name} yet, so there are no reviews, videos or community
          quotes to show.
        </p>
        <Link
          href={`/q/${slugify(evidence.researchQuery)}?fresh=true`}
          className="inline-block rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
        >
          Research {evidence.name}
        </Link>
      </section>
    );
  }

  const { report } = evidence;
  const videos = evidence.videos
    .map((v) => ({ ...v, href: safeHttpUrl(v.url) }))
    .filter((v): v is typeof v & { href: string } => v.href !== null);
  const quotes = evidence.quotes
    .map((q) => ({ ...q, href: safeHttpUrl(q.url) }))
    .filter((q): q is typeof q & { href: string } => q.href !== null);

  return (
    <section aria-labelledby="product-evidence" className="mb-8">
      <h2 id="product-evidence" className="text-section-title font-bold text-primary mb-1">
        What reviewers say
      </h2>
      <p className="text-sm text-secondary mb-4">
        From the research report{" "}
        <Link href={`/q/${report.slug}`} className="text-accent hover:underline">
          &ldquo;{report.query}&rdquo;
        </Link>
        , updated {formatLastUpdated(report.generatedAt)}.
        {!evidence.verified && " Its claims could not be fully checked, so treat them with care."}
      </p>

      {videos.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-secondary mb-2">
            Best videos
          </h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            {videos.map((v) => (
              <li key={v.url} className="border border-border rounded-xl p-4 shadow-card">
                <a
                  href={v.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="font-medium text-primary hover:text-accent text-sm"
                >
                  {v.title}
                </a>
                <p className="text-xs text-secondary mt-1">
                  {v.channel}
                  {v.views !== null && ` · ${v.views.toLocaleString("en-US")} views`}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 mb-6">
        <Claims title="Pros" claims={evidence.pros} tone="text-success" />
        <Claims title="Cons" claims={evidence.cons} tone="text-danger" />
      </div>

      {evidence.warnings.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-warning mb-2">
            Warnings
          </h3>
          <ul className="space-y-2">
            {evidence.warnings.map((w) => (
              <li key={w.warning} className="text-sm text-primary">
                <span className="text-xs font-semibold text-secondary mr-2">
                  {SEVERITY_LABEL[w.severity]}
                </span>
                {w.warning}
              </li>
            ))}
          </ul>
        </div>
      )}

      {quotes.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-secondary mb-2">
            Community quotes
          </h3>
          <ul className="space-y-3">
            {quotes.map((q) => (
              <li key={q.url + q.text}>
                <blockquote className="border-l-4 border-border pl-4 text-sm text-primary">
                  &ldquo;{q.text}&rdquo;
                  <footer className="text-xs text-secondary mt-1">
                    {q.author}, {q.source}{" "}
                    <a
                      href={q.href}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="text-accent hover:underline"
                    >
                      [source]
                    </a>
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
