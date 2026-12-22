import Link from "next/link";
import type { RadarEntry } from "@/types/api";
import { formatRelativeTime } from "@/lib/utils/formatDate";

interface LatestRadarProps {
  categoryName: string;
  categorySlug: string;
  entries: RadarEntry[];
}

/** "Coming to <Category>": the latest Radar Entries; renders nothing when there are none. */
export function LatestRadar({
  categoryName,
  categorySlug,
  entries,
}: LatestRadarProps) {
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="latest-radar" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h2 id="latest-radar" className="text-2xl font-bold">
          Coming to {categoryName}
        </h2>
        <Link
          href={`/radar?category=${encodeURIComponent(categorySlug)}`}
          className="text-sm font-semibold text-[color:var(--cat-accent)] hover:underline"
        >
          Open the Tech Radar &rarr;
        </Link>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Link
              href={`/radar?category=${encodeURIComponent(categorySlug)}`}
              className="block h-full bg-[color:var(--cat-surface)] border border-[color:var(--cat-border)] border-l-4 border-l-[color:var(--cat-accent)] rounded-xl p-5 hover:bg-[color:var(--cat-surface-hover)] transition-smooth"
            >
              <span className="block text-xs text-[color:var(--cat-muted)]">
                {formatRelativeTime(entry.publishedAt)} &middot;{" "}
                {entry.sourcePortal}
              </span>
              <span className="block mt-2 text-base font-bold text-[color:var(--cat-text)]">
                {entry.title}
              </span>
              <span className="block mt-2 text-sm text-[color:var(--cat-muted)]">
                {entry.summary}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
