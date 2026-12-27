import Link from "next/link";
import type { CategoryProduct } from "@/types/api";
import { safeImages } from "@/lib/utils/safeUrl";
import { formatPrice } from "@/lib/utils/formatPrice";
import { formatRelativeTime } from "@/lib/utils/formatDate";

/**
 * A Product on a Category page: image, Brand, name, the best Offer's price and how many
 * Vendors list it. Each part shows only when there is data; nothing is invented.
 */
export function ProductCard({ product }: { product: CategoryProduct }) {
  const [image] = safeImages(product.image ? [product.image] : []);
  const best = product.bestPrice;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="block h-full bg-[color:var(--cat-surface)] border border-[color:var(--cat-border)] rounded-2xl p-5 shadow-card hover:bg-[color:var(--cat-surface-hover)] hover:border-[color:var(--cat-accent)] transition-smooth"
    >
      <span className="flex h-36 items-center justify-center rounded-xl bg-white p-2">
        {image ? (
          // Aggregator images come from arbitrary hosts, so next/image cannot optimise them
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="max-h-32 w-auto object-contain"
          />
        ) : (
          <span aria-hidden="true" className="h-16 w-28 rounded-md border-[3px] border-[#94A3B8] bg-[#CBD5E1]" />
        )}
      </span>
      {product.brand && (
        <span className="block mt-4 text-xs font-semibold uppercase tracking-wide text-[color:var(--cat-accent)]">
          {product.brand}
        </span>
      )}
      <span className="block mt-1 text-lg font-bold text-[color:var(--cat-text)]">
        {product.name}
      </span>
      {product.productType && (
        <span className="block mt-1 text-sm text-[color:var(--cat-muted)]">
          {product.productType}
        </span>
      )}
      {best && (
        <span className="mt-3 block">
          <span className="text-xl font-extrabold text-[color:var(--cat-text)]">
            {formatPrice(best.price, best.currency)}
          </span>{" "}
          <span className="text-sm text-[color:var(--cat-muted)]">
            best of {best.stores} {best.stores === 1 ? "store" : "stores"}
          </span>
          {best.availability === "out_of_stock" && (
            <span className="block mt-1 text-xs font-semibold text-[color:var(--cat-muted)]">Out of stock</span>
          )}
          <span className="block mt-1 text-xs text-[color:var(--cat-muted)]">
            Price checked {formatRelativeTime(best.checkedAt)}
          </span>
        </span>
      )}
    </Link>
  );
}
