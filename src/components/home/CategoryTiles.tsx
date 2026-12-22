import Link from "next/link";
import { getCategories } from "@/lib/api/categories";
import type { Category } from "@/types/api";

/**
 * Browse Categories tiles on the home page (Server Component).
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
    <section aria-labelledby="browse-categories" className="mt-12 sm:mt-16">
      <h2
        id="browse-categories"
        className="text-section-title font-bold text-primary mb-6"
      >
        Browse Categories
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
        {categories.map((category) => (
          <li key={category.slug}>
            <Link
              href={`/categories/${category.slug}`}
              className="block h-full bg-background border border-border rounded-xl p-6 shadow-card hover:shadow-card-hover transition-smooth"
            >
              <span className="block text-xl font-bold text-primary">
                {category.name}
              </span>
              <span className="block mt-2 text-sm text-secondary">
                {category.productTypes.length > 1
                  ? category.productTypes.map((t) => t.name).join(", ")
                  : category.brands.slice(0, 4).map((b) => b.name).join(", ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
