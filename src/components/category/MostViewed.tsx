import Link from "next/link";
import type { MostViewedProduct } from "@/types/api";

interface MostViewedProps {
  categoryName: string;
  products: MostViewedProduct[];
}

/** "Most viewed in <Category>": renders nothing when no Product was viewed recently. */
export function MostViewed({ categoryName, products }: MostViewedProps) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="most-viewed" className="mt-12">
      <h2 id="most-viewed" className="text-2xl font-bold mb-4">
        Most viewed in {categoryName}
      </h2>
      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product, i) => (
          <li key={product.slug}>
            <Link
              href={`/products/${product.slug}`}
              className="block h-full bg-[color:var(--cat-surface)] border border-[color:var(--cat-border)] rounded-xl p-5 shadow-card hover:bg-[color:var(--cat-surface-hover)] hover:border-[color:var(--cat-accent)] transition-smooth"
            >
              <span className="block text-xs font-semibold uppercase tracking-wide text-[color:var(--cat-accent)]">
                #{i + 1}
                {product.brand ? ` · ${product.brand}` : ""}
              </span>
              <span className="block mt-1 text-lg font-bold text-[color:var(--cat-text)]">
                {product.name}
              </span>
              <span className="block mt-2 text-sm text-[color:var(--cat-muted)]">
                {product.views.toLocaleString("en-US")}{" "}
                {product.views === 1 ? "view" : "views"} this week
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
