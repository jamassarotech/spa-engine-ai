import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPriceHistory, getProductBySlug, getProductEvidence } from "@/lib/api/products";
import { Header } from "@/components/layout/Header";
import { TrackButton } from "@/components/tracking/TrackButton";
import { SaveButton } from "@/components/saved/SaveButton";
import { DealScorePanel } from "@/components/product/DealScore";
import { ProductMedia } from "@/components/product/ProductMedia";
import { OffersTable } from "@/components/product/OffersTable";
import { ProductEvidence } from "@/components/product/ProductEvidence";
import { PriceHistoryChart } from "@/components/product/PriceHistoryChart";
import { RelatedContent } from "@/components/product/RelatedContent";
import { safeHttpUrl, safeImages } from "@/lib/utils/safeUrl";
import { JsonLd } from "@/lib/utils/jsonLd";
import { formatPrice } from "@/lib/utils/formatPrice";

interface PageProps {
  params: { slug: string };
}

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://spa-engine-ai.vercel.app";

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) {
    return { title: "Product Not Found" };
  }

  const priced = product.offers.filter((o) => o.availability !== "out_of_stock");
  const cheapest = priced[0] ?? product.offers[0];
  const description = cheapest
    ? `Compare ${product.offers.length} Offers for ${product.name}, from ${formatPrice(cheapest.price, cheapest.currency)}.`
    : `${product.name}: research, pros and cons. No Offers available yet.`;
  const url = `${baseUrl}/products/${product.slug}`;

  return {
    title: `${product.name} - Prices and Offers`,
    description,
    alternates: { canonical: url },
    openGraph: { title: product.name, description, url },
    twitter: { card: "summary_large_image", title: product.name, description },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();
  // The chart is an extra: the page still renders when the history cannot be read
  const history = await getPriceHistory(params.slug).catch(() => null);
  // Evidence is an extra too. A failed read is logged and the section is left out: it must not
  // look like "no research yet", which is only shown when the API says researched: false
  const evidence = await getProductEvidence(params.slug).catch((error: unknown) => {
    console.error(`[Product page] Could not read evidence for ${params.slug}:`, error);
    return null;
  });

  // Offers with a link that is not plain http(s) never reach structured data
  const schemaOffers = product.offers.filter((offer) => safeHttpUrl(offer.url));
  const shownImages = safeImages(product.images);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: `${baseUrl}/products/${product.slug}`,
    ...(product.brand && { brand: { "@type": "Brand", name: product.brand.name } }),
    ...(shownImages.length > 0 && { image: shownImages.map((i) => i.url) }),
    // Only real Offers; no offers block when there are none.
    ...(schemaOffers.length > 0 && {
      offers: schemaOffers.map((offer) => ({
        "@type": "Offer",
        price: offer.price,
        priceCurrency: offer.currency,
        availability:
          offer.availability === "in_stock"
            ? "https://schema.org/InStock"
            : offer.availability === "preorder"
              ? "https://schema.org/PreOrder"
              : "https://schema.org/OutOfStock",
        url: offer.url,
        seller: { "@type": "Organization", name: offer.vendor },
      })),
    }),
  };

  return (
    <>
      <Header minimal />
      <main id="main-content" className="min-h-screen bg-background py-8">
        <JsonLd data={schema} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/" className="text-sm text-secondary hover:text-primary">
            &larr; Back to search
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-4 mt-4 mb-2">
            <h1 className="text-page-title font-bold text-primary">
              {product.name}
            </h1>
            <SaveButton type="product" slug={product.slug} />
          </div>
          {product.brand && (
            <p className="text-sm text-secondary mb-2">Brand: {product.brand.name}</p>
          )}
          <p className="text-secondary mb-8">
            Offers from {product.offers.length === 1 ? "1 Vendor" : `${product.offers.length} Vendors`}
            , ordered by price and availability.
          </p>
          <div className="mb-6">
            <TrackButton slug={product.slug} />
          </div>
          <ProductMedia images={product.images} specs={product.specs} />
          <DealScorePanel dealScore={product.dealScore} />
          <OffersTable offers={product.offers} />
          {history && <PriceHistoryChart points={history.points} />}
          <ProductEvidence evidence={evidence} />
          <p className="text-xs text-secondary mt-4">
            Prices are checked automatically and may have changed since. Always
            confirm the price at the Vendor.
          </p>
          <RelatedContent related={product.related} />
        </div>
      </main>
    </>
  );
}
