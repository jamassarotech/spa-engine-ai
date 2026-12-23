import type { ProductSpec } from "@/types/api";

/**
 * Key specifications of a Product. Renders nothing when there are none:
 * no empty list, no placeholder. Server component.
 */
export function ProductSpecs({ specs }: { specs: ProductSpec[] }) {
  if (specs.length === 0) return null;

  return (
    <section aria-labelledby="key-specs" className="border border-border rounded-2xl bg-background shadow-card p-6">
      <h2 id="key-specs" className="text-lg font-bold text-primary mb-3">
        Key specs
      </h2>
      <dl className="divide-y divide-border">
        {specs.map((spec) => (
          <div key={spec.label} className="flex justify-between gap-4 py-2 text-sm">
            <dt className="text-secondary">{spec.label}</dt>
            <dd className="text-primary text-right font-medium">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
