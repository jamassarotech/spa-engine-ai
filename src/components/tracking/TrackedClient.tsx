"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useSignInHref } from "@/components/auth/useSignInHref";
import { getPriceActivity, getTrackedProducts, untrackProduct } from "@/lib/api/tracking";
import { formatPrice } from "@/lib/utils/formatPrice";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import type { PriceActivityItem, TrackedProduct } from "@/types/api";

/** Tracked Products and the "Price activity" panel. */
export function TrackedClient() {
  const { user, isLoading } = useAuth();
  const signInHref = useSignInHref();
  const [products, setProducts] = useState<TrackedProduct[] | null>(null);
  const [activity, setActivity] = useState<PriceActivityItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getTrackedProducts(), getPriceActivity()])
      .then(([p, a]) => {
        setProducts(p);
        setActivity(a);
      })
      .catch(() => setError("We could not load your tracked Products."));
  }, [user]);

  async function stop(slug: string) {
    try {
      await untrackProduct(slug);
      setProducts((prev) => (prev ?? []).filter((p) => p.slug !== slug));
      setActivity((prev) => prev.filter((a) => a.product.slug !== slug));
    } catch {
      setError("Could not stop tracking. Please try again.");
    }
  }

  if (isLoading) return null;
  if (!user) {
    return (
      <p className="text-secondary bg-subtle border border-border rounded-xl p-6">
        <Link href={signInHref} className="text-accent font-medium">
          Sign in
        </Link>{" "}
        to see the Products you track.
      </p>
    );
  }
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (products === null) return <p className="text-secondary">Loading...</p>;

  return (
    <div className="space-y-10">
      <section aria-labelledby="price-activity">
        <h2 id="price-activity" className="text-section-title font-bold text-primary mb-4">
          Price activity
        </h2>
        {activity.length === 0 ? (
          <p className="text-secondary bg-subtle border border-border rounded-xl p-6">
            No price changes yet for the Products you track. We check prices
            in the background and will email you when one drops.
          </p>
        ) : (
          <ul className="border border-border rounded-xl divide-y divide-border bg-background shadow-card">
            {activity.map((item, i) => (
              <li
                key={`${item.product.slug}-${item.vendor}-${item.changedAt}-${i}`}
                className="px-4 py-3 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/products/${item.product.slug}`}
                    className="font-medium text-primary hover:text-accent truncate block"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-secondary">
                    {item.vendor} &middot; {formatRelativeTime(item.changedAt)}
                  </p>
                </div>
                <p
                  className={
                    item.change < 0
                      ? "font-semibold text-success whitespace-nowrap"
                      : "font-semibold text-danger whitespace-nowrap"
                  }
                >
                  <span className="sr-only">
                    {item.change < 0 ? "Price dropped by " : "Price rose by "}
                  </span>
                  {item.change < 0 ? "-" : "+"}
                  {formatPrice(Math.abs(item.change), item.currency)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="tracked-products">
        <h2 id="tracked-products" className="text-section-title font-bold text-primary mb-4">
          Tracked Products
        </h2>
        {products.length === 0 ? (
          <p className="text-secondary">
            You are not tracking any Products. Open a Product page and choose
            &ldquo;Track this price&rdquo;.
          </p>
        ) : (
          <ul className="space-y-2">
            {products.map((p) => (
              <li key={p.slug} className="flex items-center justify-between gap-4">
                <Link href={`/products/${p.slug}`} className="text-primary hover:text-accent">
                  {p.name}
                </Link>
                <button
                  type="button"
                  onClick={() => stop(p.slug)}
                  className="text-sm text-secondary hover:text-primary"
                >
                  Stop tracking
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
