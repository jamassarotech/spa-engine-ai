import Link from "next/link";
import { safeHttpUrl } from "@/lib/utils/safeUrl";
import { slugify } from "@/lib/utils/slugify";
import { formatLastUpdated } from "@/lib/utils/formatDate";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { CARD_SURFACE } from "@/components/ui/Card";
import type { ProductEvidence as ProductEvidenceData, Severity } from "@/types/api";

const SEVERITY_LABEL: Record<Severity, string> = { high: "High", medium: "Medium", low: "Low" };

const CLAIM_HEADING = {
  pro: "text-success",
  con: "text-danger",
} as const;

function Claims({
  title,
  claims,
  variant,
}: {
  title: string;
  claims: ProductEvidenceData["pros"];
  variant: keyof typeof CLAIM_HEADING;
}) {
  if (claims.length === 0) return null;
  return (
    <div>
      <h3 className={`text-sm font-bold uppercase tracking-wider mb-2 ${CLAIM_HEADING[variant]}`}>{title}</h3>
      <ul className="space-y-2">
        {claims.map((claim) => {
          const sources = claim.sources.filter((url) => safeHttpUrl(url) !== null);
          return (
            <li key={claim.point} className="text-sm text-primary">
              {claim.point}
              {sources.map((url, i) => (
                <ExternalLink key={url} href={url} className="ml-1 text-xs text-accent hover:underline">
                  [source{sources.length > 1 ? ` ${i + 1}` : ""}]
                </ExternalLink>
              ))}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** What to tell the reader when a researched Product's claims are left out. */
function hiddenClaimsNote(evidence: ProductEvidenceData): string | null {
  if (evidence.hiddenClaims === "multiple_products") {
    return "This Research Report compares several Products, so its pros, cons and warnings are not shown here as if they were about this one. Read the full report for them.";
  }
  if (evidence.hiddenClaims === "unverified") {
    return "This Research Report's claims could not be checked, so its pros, cons and warnings are not shown. The videos and quotes below are real; read the full report with care.";
  }
  return null;
}

/**
 * What reviewers and the community say about a Product. Everything here comes from the
 * Research Report that covers the Product; each claim links to its source.
 * Renders nothing when the evidence could not be read (null): that is not "no research yet".
 */
export function ProductEvidence({ evidence }: { evidence: ProductEvidenceData | null }) {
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
  const note = hiddenClaimsNote(evidence);
  const videos = evidence.videos.filter((v) => safeHttpUrl(v.url) !== null);
  const quotes = evidence.quotes.filter((q) => safeHttpUrl(q.url) !== null);

  return (
    <section aria-labelledby="product-evidence" className="mb-8">
      <h2 id="product-evidence" className="text-section-title font-bold text-primary mb-1">
        What reviewers say
      </h2>
      <p className="text-sm text-secondary mb-4">
        From the Research Report{" "}
        <Link href={`/q/${report.slug}`} className="text-accent hover:underline">
          &ldquo;{report.query}&rdquo;
        </Link>
        , updated {formatLastUpdated(report.generatedAt)}.
        {note && ` ${note}`}
      </p>

      {videos.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-secondary mb-2">
            Best videos
          </h3>
          <ul className="grid gap-3 sm:grid-cols-3">
            {videos.map((v) => (
              <li key={v.url} className={`${CARD_SURFACE} p-4 shadow-card`}>
                <ExternalLink href={v.url} className="font-medium text-primary hover:text-accent text-sm">
                  {v.title}
                </ExternalLink>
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
        <Claims title="Pros" claims={evidence.pros} variant="pro" />
        <Claims title="Cons" claims={evidence.cons} variant="con" />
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
                    <ExternalLink href={q.url} className="text-accent hover:underline">
                      [source]
                    </ExternalLink>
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
