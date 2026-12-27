import { formatPrice } from "@/lib/utils/formatPrice";
import { isBetterOffer } from "@/lib/utils/offerRank";
import type { PricePoint } from "@/types/api";

const WIDTH = 640;
const HEIGHT = 200;
const PAD = { top: 16, right: 16, bottom: 28, left: 64 };

/** The best price seen at each check (in stock first), oldest first. */
function bestPriceByCheck(points: PricePoint[]) {
  const byTime = new Map<string, PricePoint>();
  for (const p of points) {
    const best = byTime.get(p.checkedAt);
    if (!best || isBetterOffer(p, best)) byTime.set(p.checkedAt, p);
  }
  return [...byTime.values()].sort(
    (a, b) => new Date(a.checkedAt).getTime() - new Date(b.checkedAt).getTime(),
  );
}

/**
 * Best price over time for a Product, as inline SVG (rendered on the server, no client code).
 * Renders nothing when there are fewer than two checks to draw.
 */
export function PriceHistoryChart({ points }: { points: PricePoint[] }) {
  const series = bestPriceByCheck(points);
  if (series.length < 2) return null;

  const currency = series[0].currency;
  const times = series.map((p) => new Date(p.checkedAt).getTime());
  const prices = series.map((p) => p.price);
  const [t0, t1] = [Math.min(...times), Math.max(...times)];
  const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  const span = hi - lo || 1;
  const x = (t: number) =>
    PAD.left + ((t - t0) / (t1 - t0 || 1)) * (WIDTH - PAD.left - PAD.right);
  const y = (price: number) =>
    PAD.top + (1 - (price - lo) / span) * (HEIGHT - PAD.top - PAD.bottom);
  const path = series
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(times[i]).toFixed(1)},${y(p.price).toFixed(1)}`)
    .join(" ");
  const date = (t: number) =>
    new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const summary = `Best price from ${formatPrice(prices[0], currency)} on ${date(t0)} to ${formatPrice(prices[prices.length - 1], currency)} on ${date(t1)}; lowest ${formatPrice(lo, currency)}, highest ${formatPrice(hi, currency)}.`;

  return (
    <section aria-labelledby="price-history" className="mt-8">
      <h2 id="price-history" className="text-xs font-bold tracking-wider text-secondary uppercase mb-2">
        Price history
      </h2>
      <figure className="border border-border rounded-xl bg-background shadow-card p-4">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={summary}
          className="w-full h-auto"
        >
          <title>{summary}</title>
          <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(hi)} y2={y(hi)} stroke="currentColor" strokeOpacity={0.15} />
          <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(lo)} y2={y(lo)} stroke="currentColor" strokeOpacity={0.15} />
          <text x={PAD.left - 8} y={y(hi) + 4} textAnchor="end" fontSize="11" fill="currentColor" className="text-secondary">
            {formatPrice(hi, currency)}
          </text>
          <text x={PAD.left - 8} y={y(lo) + 4} textAnchor="end" fontSize="11" fill="currentColor" className="text-secondary">
            {formatPrice(lo, currency)}
          </text>
          <text x={PAD.left} y={HEIGHT - 8} fontSize="11" fill="currentColor" className="text-secondary">
            {date(t0)}
          </text>
          <text x={WIDTH - PAD.right} y={HEIGHT - 8} textAnchor="end" fontSize="11" fill="currentColor" className="text-secondary">
            {date(t1)}
          </text>
          <path d={path} fill="none" stroke="currentColor" strokeWidth={2} className="text-accent" />
          {series.map((p, i) => (
            <circle key={p.checkedAt} cx={x(times[i])} cy={y(p.price)} r={3} fill="currentColor" className="text-accent" />
          ))}
        </svg>
        <figcaption className="mt-2 text-xs text-secondary">
          Lowest Offer price at each automatic check. {summary}
        </figcaption>
      </figure>
    </section>
  );
}
