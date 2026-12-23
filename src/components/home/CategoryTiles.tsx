import Link from "next/link";
import { getCategories } from "@/lib/api/categories";
import type { Category } from "@/types/api";

/** Look of each Browse tile, keyed by Category slug; other Categories get the plain look. */
const TILE_STYLES: Record<
  string,
  { card: string; blurb: string; cta: string; ctaText: string; description: string }
> = {
  tvs: {
    card: "bg-gradient-to-br from-[#0B1020] to-[#1B2A5A] text-white",
    blurb: "text-[#C7D2F0]",
    cta: "text-white",
    ctaText: "Enter the showroom",
    description: "Samsung, LG and more. OLED, Mini-LED, gaming.",
  },
  tech: {
    card: "bg-gradient-to-br from-white to-[#E3E9F4] border border-[#D5DDEC] text-primary",
    blurb: "text-[#475569]",
    cta: "text-accent-hover",
    ctaText: "Browse Tech",
    description: "Apple and other top brands. Laptops, smartphones and more.",
  },
  "video-games": {
    card: "bg-gradient-to-br from-[#0B0614] to-[#2A1850] text-white",
    blurb: "text-[#D5C8EE]",
    cta: "text-[#3DFFA0]",
    ctaText: "Press start",
    description: "Consoles and games. Prices, reviews and what is coming.",
  },
};

const PLAIN_STYLE = {
  card: "bg-white border border-border text-primary",
  blurb: "text-[#475569]",
  cta: "text-accent-hover",
  ctaText: "Browse",
  description: "",
};

/** Small drawn mark at the top of a tile: a screen, a laptop and phone, or a game pad. */
function TileArt({ slug }: { slug: string }) {
  if (slug === "tvs") {
    return (
      <div
        aria-hidden="true"
        className="w-[120px] h-[74px] rounded-lg bg-[#05070F] border-[3px] border-[#3B4A7A] shadow-[0_0_40px_rgba(99,140,255,0.45)]"
      />
    );
  }
  if (slug === "tech") {
    return (
      <div aria-hidden="true" className="flex items-end gap-2.5">
        <div className="w-24 h-[62px] rounded-t-md rounded-b-sm bg-[#CBD5E1] border-[3px] border-[#94A3B8]" />
        <div className="w-[34px] h-16 rounded-lg bg-[#CBD5E1] border-[3px] border-[#94A3B8]" />
      </div>
    );
  }
  if (slug === "video-games") {
    return (
      <div
        aria-hidden="true"
        className="w-[96px] h-[52px] rounded-[26px] bg-[#1A0F2E] border-[3px] border-[#7C58BF] shadow-[0_0_36px_rgba(61,255,160,0.35)]"
      />
    );
  }
  return <div aria-hidden="true" className="w-[90px] h-[50px] rounded-full bg-[#E2E8F0]" />;
}

/**
 * Browse the store tiles on the home page (Server Component).
 * Renders nothing if the API is unreachable: the search box still works.
 */
export async function CategoryTiles() {
  let categories: Category[] = [];
  try {
    categories = await getCategories();
  } catch {
    return null;
  }
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="browse-categories" className="max-w-[1180px] mx-auto w-full px-4 sm:px-8 py-6">
      <h2
        id="browse-categories"
        className="text-[26px] font-bold tracking-tight text-primary mb-5"
      >
        Browse the store
      </h2>
      <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
        {categories.map((category) => {
          const style = TILE_STYLES[category.slug] ?? PLAIN_STYLE;
          const description =
            style.description ||
            category.brands.slice(0, 4).map((b) => b.name).join(", ");
          return (
            <li key={category.slug}>
              <Link
                href={`/categories/${category.slug}`}
                className={`flex h-full min-h-[260px] flex-col justify-between rounded-[20px] p-7 transition-smooth hover:-translate-y-0.5 hover:shadow-card-hover ${style.card}`}
              >
                <TileArt slug={category.slug} />
                <span className="block">
                  <span className="block text-[28px] font-extrabold">
                    {category.name}
                  </span>
                  <span className={`block mt-1.5 text-sm leading-normal ${style.blurb}`}>
                    {description}
                  </span>
                  <span className={`block mt-3.5 text-[13px] font-semibold ${style.cta}`}>
                    {style.ctaText} &rarr;
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
