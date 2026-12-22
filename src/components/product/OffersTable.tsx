import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils/formatPrice";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import { safeHttpUrl } from "@/lib/utils/safeUrl";
import type { Offer, OfferAvailability } from "@/types/api";

const AVAILABILITY: Record<
  OfferAvailability,
  { label: string; variant: "success" | "warning" | "danger" }
> = {
  in_stock: { label: "In stock", variant: "success" },
  preorder: { label: "Pre-order", variant: "warning" },
  out_of_stock: { label: "Out of stock", variant: "danger" },
};

/**
 * Offers across Vendors, in the order the API returns them (price, then availability).
 */
export function OffersTable({ offers }: { offers: Offer[] }) {
  if (offers.length === 0) {
    return (
      <p className="text-secondary bg-subtle border border-border rounded-xl p-6">
        We have no Offers for this Product yet. No Vendor prices have been
        found, so we can&apos;t tell you where to buy it.
      </p>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto border border-border rounded-xl bg-background shadow-card">
        <table className="w-full text-left">
          <thead className="bg-subtle text-sm text-secondary">
            <tr>
              <th className="px-4 py-3 font-medium">Vendor</th>
              <th className="px-4 py-3 font-medium">Price</th>
              <th className="px-4 py-3 font-medium">Availability</th>
              <th className="px-4 py-3 font-medium">Price checked</th>
              <th className="px-4 py-3 font-medium">
                <span className="sr-only">Link</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {offers.map((offer, index) => {
              const availability = AVAILABILITY[offer.availability];
              const href = safeHttpUrl(offer.url);
              return (
                <tr
                  key={`${offer.vendor}-${index}`}
                  className={
                    offer.isStale
                      ? "border-t border-border opacity-60"
                      : "border-t border-border"
                  }
                >
                  <td className="px-4 py-4 font-medium text-primary">
                    {offer.vendor}
                  </td>
                  <td className="px-4 py-4 font-bold text-primary">
                    {formatPrice(offer.price, offer.currency)}
                    {offer.isStale && (
                      <span className="block text-xs font-normal text-secondary">
                        Last known price, may have changed
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <Badge variant={availability.variant}>
                      {availability.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-4 text-sm text-secondary">
                    <time dateTime={offer.lastCheckedAt}>
                      {formatRelativeTime(offer.lastCheckedAt)}
                    </time>
                    {offer.isStale && (
                      <div className="mt-1">
                        <Badge variant="warning">Stale price</Badge>
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel={
                        offer.isAffiliate
                          ? "sponsored noopener noreferrer"
                          : "nofollow noopener noreferrer"
                      }
                      className="inline-flex items-center px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover transition-colors font-medium text-sm"
                    >
                      View at {offer.vendor}
                    </a>
                    ) : (
                      <span className="text-sm text-secondary">Link unavailable</span>
                    )}
                    {href && offer.isAffiliate && (
                      <p className="mt-1 text-xs text-secondary">
                        Affiliate link
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {offers.some((offer) => offer.isAffiliate) && (
        <p className="mt-3 text-sm text-secondary">
          Links marked &quot;Affiliate link&quot; are affiliate links: we may
          earn a commission if you buy through them, at no extra cost to you.
          Commission never affects how Vendors are ordered; that depends only on
          price and availability.
        </p>
      )}
    </div>
  );
}
