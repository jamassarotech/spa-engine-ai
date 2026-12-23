import Link from "next/link";
import { getRadarEntries } from "@/lib/api/radar";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import type { RadarEntry } from "@/types/api";

/** "On the Tech Radar": the three newest live entries. Renders nothing when there are none or the API is down. */
export async function HomeRadar() {
  let entries: RadarEntry[] = [];
  try {
    entries = await getRadarEntries({ limit: 3 });
  } catch {
    return null;
  }
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="home-radar" className="max-w-[1180px] mx-auto w-full px-4 sm:px-8 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <h2 id="home-radar" className="text-[26px] font-bold tracking-tight text-primary">
          On the Tech Radar
        </h2>
        <Link href="/radar" className="text-sm font-semibold text-accent-hover hover:underline">
          See the full radar &rarr;
        </Link>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {entries.map((entry) => (
          <li key={entry.id}>
            <Link
              href={`/radar?category=${encodeURIComponent(entry.category.slug)}`}
              className="block h-full bg-white border border-[#E2E8F0] rounded-2xl p-[22px] hover:shadow-card-hover transition-smooth"
            >
              <span className="flex justify-between text-xs font-bold tracking-wide">
                <span className="text-accent-hover uppercase">{entry.category.name}</span>
                <span className="font-medium text-[#475569]">
                  {formatRelativeTime(entry.publishedAt)}
                </span>
              </span>
              <span className="block mt-3 text-lg font-bold leading-snug text-primary">
                {entry.title}
              </span>
              <span className="block mt-2 text-sm leading-normal text-[#475569] line-clamp-3">
                {entry.summary}
              </span>
              <span className="block mt-3.5 text-xs text-[#475569]">
                Source: {entry.sourcePortal}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
