import type { ProductImage, ProductSpec } from "@/types/api";
import { safeHttpUrl } from "@/lib/utils/safeUrl";

interface ProductMediaProps {
  images: ProductImage[];
  specs: ProductSpec[];
}

/**
 * Images and key specifications of a Product. Each part renders only when there is data:
 * no placeholder image, no empty specifications list. Server component.
 */
export function ProductMedia({ images, specs }: ProductMediaProps) {
  // Image links come from a third-party aggregator: only plain web links are rendered
  const shown = images.filter((image) => safeHttpUrl(image.url));
  if (shown.length === 0 && specs.length === 0) return null;

  return (
    <section aria-label="Product details" className="mb-8 grid gap-6 sm:grid-cols-2">
      {shown.length > 0 && (
        <ul className="grid grid-cols-2 gap-3" aria-label="Product images">
          {shown.map((image) => (
            <li
              key={image.url}
              className="flex items-center justify-center rounded-lg border border-border bg-white p-2"
            >
              {/* Aggregator images come from arbitrary hosts, so next/image cannot optimise them */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={image.alt}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="max-h-48 w-auto object-contain"
              />
            </li>
          ))}
        </ul>
      )}
      {specs.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-primary mb-3">Key specifications</h2>
          <dl className="divide-y divide-border rounded-lg border border-border">
            {specs.map((spec) => (
              <div key={spec.label} className="flex justify-between gap-4 px-3 py-2 text-sm">
                <dt className="text-secondary">{spec.label}</dt>
                <dd className="text-primary text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}
