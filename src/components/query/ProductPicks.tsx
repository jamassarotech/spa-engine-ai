import Link from "next/link";
import { formatPrice } from "@/lib/utils/formatPrice";
import type { ProductPicksProps } from "@/types/components";

export function ProductPicks({ products }: ProductPicksProps) {
  // Don't render if no recommendations
  if (!products || products.length === 0) {
    return null;
  }

  const sortedRecommendations = [...products].sort((a, b) => b.score - a.score);

  return (
    <section aria-labelledby="top-picks" className="mb-12">
      <h2 id="top-picks" className="text-2xl font-bold text-primary mb-1">
        Where to buy the top picks
      </h2>
      <p className="text-secondary mb-5">
        Open a Product to compare its Offers across Vendors.
      </p>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {sortedRecommendations.map((rec, index) => {
          // The API ranks Offers in stock first, so the first one is the best a shopper can buy
          const cheapest = rec.offers[0] ?? null;
          return (
            <li key={rec.slug}>
              <Link
                href={`/products/${rec.slug}`}
                className="flex h-full flex-col bg-background border border-border rounded-2xl p-5 shadow-card hover:shadow-card-hover hover:border-accent transition-smooth"
              >
                <span className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wide text-accent-hover">
                    {index === 0 ? "Top pick" : `Pick ${index + 1}`}
                  </span>
                  {rec.dealScore ? (
                    <span title={rec.dealScore.explanation} className="text-secondary">
                      Deal Score <strong className="text-primary text-sm">{rec.dealScore.value}</strong>
                    </span>
                  ) : (
                    <span className="text-secondary">Score {rec.score}/100</span>
                  )}
                </span>
                <span className="mt-3 block text-lg font-bold text-primary line-clamp-2">{rec.name}</span>
                <span className="mt-2 block text-sm text-secondary flex-1">{rec.summary}</span>
                <span className="mt-4 block">
                  {cheapest ? (
                    <>
                      <span className="text-2xl font-extrabold text-primary">
                        {formatPrice(cheapest.price, cheapest.currency)}
                      </span>{" "}
                      <span className="text-sm text-secondary">at {cheapest.vendor}</span>
                      {cheapest.availability === "out_of_stock" && (
                        <span className="block text-xs font-semibold text-secondary">Out of stock</span>
                      )}
                      <span className="block mt-1 text-xs text-secondary">
                        {rec.offers.length} {rec.offers.length === 1 ? "Offer" : "Offers"}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-secondary">No Offers yet</span>
                  )}
                </span>
                <span className="mt-3 block text-sm font-semibold text-accent-hover">
                  {rec.offers.length > 1 ? `Compare ${rec.offers.length} stores` : "View Offers"} &rarr;
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="text-secondary text-xs mt-4">
        {products.some((p) => p.offers.some((o) => o.isAffiliate)) &&
          "Some Offer links are affiliate links: we may earn a commission if you buy through them, at no extra cost to you. Commission never affects Vendor order. "}
        The score reflects how well the research sources rate the Product. Offer
        prices are checked automatically and may have changed.
      </p>
    </section>
  );
}
