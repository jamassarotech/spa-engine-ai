import { getCounts } from "@/lib/api/counts";
import type { SiteCounts as Counts } from "@/types/api";

/**
 * Figures counted from stored data (Server Component).
 * Renders nothing when the API is unreachable or nothing is stored yet:
 * no figure is ever shown that was not counted.
 */
export async function SiteCounts() {
  let counts: Counts;
  try {
    counts = await getCounts();
  } catch {
    return null;
  }
  if (counts.reportsCompleted === 0) return null;

  const items = [
    { label: counts.reportsCompleted === 1 ? "research completed" : "researches completed", value: counts.reportsCompleted },
    { label: counts.sourcesAnalysed === 1 ? "source analysed" : "sources analysed", value: counts.sourcesAnalysed },
    { label: counts.productsTracked === 1 ? "Product tracked" : "Products tracked", value: counts.productsTracked },
  ];

  return (
    <dl className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-4">
      {items.map((item) => (
        <div key={item.label} className="text-center">
          <dd className="text-2xl font-bold text-primary">
            {item.value.toLocaleString("en-US")}
          </dd>
          <dt className="text-sm text-secondary">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
