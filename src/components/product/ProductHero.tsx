import type { ReactNode } from "react";
import type { Product, PriceHistory, PricePoint } from "@/types/api";
import { safeImages } from "@/lib/utils/safeUrl";
import { formatPrice } from "@/lib/utils/formatPrice";
import { isBetterOffer } from "@/lib/utils/offerRank";

/** Best price at the earliest check (in stock first) and the days between that check and the newest one; null when there is one check or none. */
function sinceFirstCheck(history: PriceHistory | null) {
  if (!history || history.points.length === 0) return null;
  const byTime = new Map<number, PricePoint>();
  for (const p of history.points) {
    const t = new Date(p.checkedAt).getTime();
    const current = byTime.get(t);
    if (!current || isBetterOffer(p, current)) byTime.set(t, p);
  }
  const times = [...byTime.keys()].sort((a, b) => a - b);
  if (times.length < 2) return null;
  const days = Math.max(1, Math.round((times[times.length - 1] - times[0]) / 86_400_000));
  return { firstPrice: byTime.get(times[0])!.price, days, currency: history.points[0].currency };
}

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-subtle px-4 py-3">
      <div className="text-[11px] font-bold uppercase tracking-wider text-secondary">{label}</div>
      <div className="mt-1 text-2xl font-extrabold text-primary">{children}</div>
    </div>
  );
}

/**
 * Top of the Product page: image, Brand and type, name, and three figures that are all
 * counted from stored data (Deal Score, best price now, change since the first check).
 * Each tile appears only when its figure exists. Server component.
 */
export function ProductHero({
  product,
  history,
  actions,
}: {
  product: Product;
  history: PriceHistory | null;
  actions: ReactNode;
}) {
  const images = safeImages(product.images);
  const [main, ...more] = images;
  // The API ranks Offers in stock first, so the first one is the best a shopper can buy
  const bestOffer = product.offers[0] ?? null;
  const best = bestOffer ? bestOffer.price : null;
  const currency = bestOffer?.currency ?? "USD";
  const since = sinceFirstCheck(history);
  const change = best !== null && since ? best - since.firstPrice : null;

  const eyebrow = [product.brand?.name, product.productType?.name].filter(Boolean).join(" \u00b7 ");

  return (
    <section className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] mb-10">
      {main && (
        <div>
          <div className="flex items-center justify-center rounded-2xl border border-border bg-white p-4 aspect-[4/3]">
            {/* Aggregator images come from arbitrary hosts, so next/image cannot optimise them */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={main.url}
              alt={main.alt}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain"
            />
          </div>
          {more.length > 0 && (
            <ul className="mt-3 grid grid-cols-4 gap-2" aria-label="More images">
              {more.slice(0, 4).map((image) => (
                <li key={image.url} className="flex items-center justify-center rounded-lg border border-border bg-white p-1 aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image.url} alt={image.alt} loading="lazy" referrerPolicy="no-referrer" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className={main ? "" : "md:col-span-2"}>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-accent-hover">{eyebrow}</p>
        )}
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-primary text-balance">
          {product.name}
        </h1>
        <p className="mt-2 text-secondary">
          Offers from {product.offers.length === 1 ? "1 Vendor" : `${product.offers.length} Vendors`}, ordered by price and availability.
        </p>

        {(product.dealScore || best !== null) && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {product.dealScore && <Tile label="Deal Score"><span className="text-accent-hover">{product.dealScore.value}</span></Tile>}
            {best !== null && (
              <Tile label="Best price now">
                {formatPrice(best, currency)}
                {bestOffer?.availability === "out_of_stock" && (
                  <span className="block text-xs font-semibold text-secondary">Out of stock everywhere</span>
                )}
              </Tile>
            )}
            {change !== null && since && (
              <Tile label={`Since first check (${since.days} ${since.days === 1 ? "day" : "days"})`}>
                {change === 0 ? "No change" : `${change < 0 ? "\u2212" : "+"}${formatPrice(Math.abs(change), since.currency)}`}
              </Tile>
            )}
          </div>
        )}
        {product.dealScore && (
          <p className="mt-4 rounded-xl bg-[#E6ECFA] px-4 py-3 text-sm text-[#1E293B]">
            <strong>How the Deal Score is worked out:</strong> {product.dealScore.explanation}
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>
      </div>
    </section>
  );
}
