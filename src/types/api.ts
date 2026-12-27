/**
 * API Response Types
 * Based on the backend API structure
 */

/**
 * Main API Response Structure
 */
export interface QueryResult {
  query: string;
  metadata: QueryMetadata;
  summary: QuerySummary;
  pros: ProPoint[];
  cons: ConPoint[];
  warnings: Warning[];
  quotes: Quote[];
  sources: Sources;
  products?: ReportProduct[];
}

/**
 * Metadata about the query execution
 */
export interface QueryMetadata {
  sourceCount: number;
  lastUpdated: string; // ISO 8601 timestamp
  cached: boolean;
  confidence: "low" | "medium" | "high";
}

/**
 * Summary section with title and verdict
 */
export interface QuerySummary {
  title: string;
  verdict: string;
}

/**
 * Pro point with supporting sources
 */
export interface ProPoint {
  point: string;
  sources: string[];
}

/**
 * Con point with supporting sources
 */
export interface ConPoint {
  point: string;
  sources: string[];
}

/** How serious a Warning is. */
export type Severity = "low" | "medium" | "high";

/**
 * Warning with severity level
 */
export interface Warning {
  warning: string;
  severity: Severity;
}

/** A Brand, Category or similar thing a page links to. */
export interface NamedRef {
  slug: string;
  name: string;
}

/**
 * Quote from a source
 */
export interface Quote {
  text: string;
  author: string;
  source: string;
  url: string;
}

/**
 * All sources organized by platform
 */
export interface Sources {
  youtube: YouTubeSource[];
  reddit: RedditSource[];
}

/**
 * YouTube video source
 */
export interface YouTubeSource {
  type: "youtube";
  title: string;
  url: string;
  author: string;
  publishedAt: string; // ISO 8601 timestamp
  score: number;
}

/**
 * Reddit post/comment source
 */
export interface RedditSource {
  type: "reddit";
  title: string;
  url: string;
  author: string | null;
  publishedAt: string; // ISO 8601 timestamp
  score: number;
}

/**
 * API Error Response
 */
export interface APIError {
  error: string;
  message: string;
  statusCode: number;
}

/**
 * Search History Item (Backend Response - snake_case)
 */
export interface SearchHistoryItemRaw {
  id: number;
  original_query: string;
  normalized_query: string;
  slug: string;
  query_type: string;
  status: string;
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
}

/**
 * Search History Item (Frontend - camelCase)
 */
export interface SearchHistoryItem {
  id: string;
  query: string;
  slug: string;
  userId?: string;
  createdAt: string; // ISO 8601 timestamp
  updatedAt: string; // ISO 8601 timestamp
}

/**
 * Search History Response (Backend - snake_case)
 */
export interface SearchHistoryResponseRaw {
  userId: string;
  searches: SearchHistoryItemRaw[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Search History Response (Frontend - camelCase)
 */
export interface SearchHistoryResponse {
  searches: SearchHistoryItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Create Search Request
 */
export interface CreateSearchRequest {
  query: string;
  slug: string;
  userId?: string; // Optional - backend generates if not provided
}

/**
 * Create Search Response
 */
export interface CreateSearchResponse {
  id: string;
  query: string;
  slug: string;
  userId: string;
  createdAt: string;
}

/**
 * Offers and Products
 */
export type OfferAvailability = "in_stock" | "preorder" | "out_of_stock";

export interface Offer {
  vendor: string;
  price: number;
  currency: string;
  availability: OfferAvailability;
  url: string;
  isAffiliate: boolean;
  lastCheckedAt: string;
  /** True when the price was last checked more than 24 hours ago. */
  isStale: boolean;
}

export interface DealScoreComponent {
  key: "price" | "sentiment" | "availability";
  label: string;
  /** Percent weight of this input in the score. */
  weight: number;
  value: number;
  detail: string;
}

/** Null when an input (price history, report evidence, Offers) is missing. */
export interface DealScore {
  value: number;
  explanation: string;
  components: DealScoreComponent[];
}

/** Figures counted from stored data (GET /api/counts). */
export interface SiteCounts {
  reportsCompleted: number;
  sourcesAnalysed: number;
  productsTracked: number;
}

/** A Product as listed on a Research Report. */
export interface ReportProduct {
  slug: string;
  name: string;
  summary: string;
  score: number;
  offers: Offer[];
  dealScore: DealScore | null;
}

/** What a Product page links to (all lists empty when nothing is related). */
export interface RelatedContent {
  products: {
    slug: string;
    name: string;
    brand: NamedRef | null;
    category: NamedRef | null;
  }[];
  reports: { slug: string; title: string }[];
  radarEntries: {
    id: number;
    title: string;
    summary: string;
    sourcePortal: string;
    sourceUrl: string;
    publishedAt: string;
  }[];
}

/** An image of a Product from the shopping aggregator, with descriptive alt text. */
export interface ProductImage {
  url: string;
  alt: string;
}

/** One key specification of a Product. */
export interface ProductSpec {
  label: string;
  value: string;
}

/** A Product page (GET /api/products/:slug). */
export interface Product {
  slug: string;
  name: string;
  brand: NamedRef | null;
  category?: NamedRef | null;
  productType?: NamedRef | null;
  /** Empty when the Product has none: the page shows no image area. */
  images: ProductImage[];
  specs: ProductSpec[];
  offers: Offer[];
  dealScore: DealScore | null;
  related: RelatedContent;
}

/** One price seen for one Vendor at one check (GET /api/products/:slug/price-history). */
export interface PricePoint {
  vendor: string;
  price: number;
  currency: string;
  availability: OfferAvailability;
  checkedAt: string;
}

export interface PriceHistory {
  slug: string;
  name: string;
  /** Oldest first */
  points: PricePoint[];
}

// Categories (TVs, Tech, Video Games)
export type CategoryFilterOption = NamedRef;

export interface Category {
  slug: string;
  name: string;
  productTypes: CategoryFilterOption[];
  brands: CategoryFilterOption[];
  /** Default questions that start a search */
  starterQuestions: string[];
}

export interface CategoryProduct {
  slug: string;
  name: string;
  brand: string | null;
  productType: string | null;
  /** First stored image, or null */
  image?: ProductImage | null;
  /** Lowest stored price across Vendors, counted from Offers; null when the Product has none */
  bestPrice?: { price: number; currency: string; availability?: OfferAvailability; stores: number; checkedAt: string } | null;
}

export interface MostViewedProduct extends CategoryProduct {
  /** Views over the recent window (a count, nothing about who viewed) */
  views: number;
}

export interface CategoryWithProducts extends Category {
  products: CategoryProduct[];
  /** Most-viewed Products of the Category; empty when none were viewed recently */
  mostViewed?: MostViewedProduct[];
}

// ---------------------------------------------------------------------------
// Auth (magic-link sign-in)
// ---------------------------------------------------------------------------

export interface AuthUser {
  id: string;
  email: string;
}

export interface VerifyResponse {
  sessionToken: string;
  user: AuthUser;
}

// Price tracking and alerts
export interface TrackedProduct {
  slug: string;
  name: string;
  trackedSince: string;
}

/** One Vendor price change for a tracked Product (GET /api/tracked/activity). */
export interface PriceActivityItem {
  product: { slug: string; name: string };
  vendor: string;
  previousPrice: number;
  price: number;
  /** Negative for a drop */
  change: number;
  currency: string;
  changedAt: string;
}

// ---------------------------------------------------------------------------
// Tech Radar
// ---------------------------------------------------------------------------

export interface RadarEntry {
  id: number;
  category: CategoryFilterOption;
  brand: CategoryFilterOption | null;
  title: string;
  summary: string;
  /** Exact sentence from the source, or null */
  quote: string | null;
  sourcePortal: string;
  sourceUrl: string;
  /** Every source the entry cites (more than one when portals covered the same story) */
  sources: { portal: string; url: string }[];
  publishedAt: string;
  status: "live" | "hidden";
  /** Products we hold that the entry is about */
  relatedProducts: { slug: string; name: string }[];
  /** Research Reports on those Products */
  relatedReports: { slug: string; title: string }[];
}

// ---------------------------------------------------------------------------
// Saved Research
// ---------------------------------------------------------------------------

export const SAVED_ITEM_TYPES = ["report", "product"] as const;
export type SavedItemType = (typeof SAVED_ITEM_TYPES)[number];

export interface SavedItem {
  type: SavedItemType;
  slug: string;
  title: string;
  /** Research Reports only */
  verdict: string | null;
  confidence: "high" | "medium" | "low" | null;
  sourceCount: number | null;
  lastUpdated: string | null;
  savedAt: string;
}

/** Why the search agent stopped gathering evidence (the API's STOP_REASONS). */
export type AgentStopReason = "completed" | "step_cap" | "spend_cap" | "budget_exhausted";

/**
 * Streamed search (POST /api/search/stream): progress events, one per SSE event name.
 * The stream ends with `report` (a QueryResult) or `error` (SearchStreamErrorBody).
 */
export type SearchProgressEvent =
  | { type: "started"; query: string; queryType: string; maxSteps: number; maxSpendUSD: number }
  | { type: "step"; step: number; maxSteps: number }
  | { type: "tool_call"; step: number; tool: string; arguments: Record<string, unknown> }
  | { type: "tool_result"; step: number; tool: string; ok: boolean; summary: string }
  | { type: "evidence"; sourceCount: number; youtube: number; reddit: number }
  | { type: "thin_evidence"; sourceCount: number; minSources: number }
  | { type: "stopped"; reason: AgentStopReason; note?: string }
  | { type: "verification"; status: "checked" | "skipped" | "failed"; checked: number; dropped: number }
  | { type: "products"; count: number }
  | { type: "completed"; steps: number; spendUSD: number; stopReason: AgentStopReason | "cached"; cached?: boolean };

export interface SearchStreamErrorBody {
  status: number;
  error: string;
  message: string;
  code?: string;
  period?: "daily" | "monthly";
}

// Product page evidence (from the Research Reports that cover the Product)
export interface ProductEvidenceVideo {
  title: string;
  channel: string | null;
  url: string;
  views: number | null;
  publishedAt: string | null;
}

export interface ProductEvidenceQuote {
  text: string;
  author: string;
  source: string;
  url: string;
}

export interface ProductEvidenceClaim {
  point: string;
  sources: string[];
}

export interface ProductEvidence {
  slug: string;
  name: string;
  researched: boolean;
  /** False when the report's claims could not be checked by the Agent */
  verified: boolean;
  /**
   * Why pros, cons and warnings are empty for a researched Product: the report compares several
   * Products ("multiple_products") or its claims were not verified ("unverified"); null when shown.
   */
  hiddenClaims: "multiple_products" | "unverified" | null;
  /** What to search to research a Product that has no report yet */
  researchQuery: string;
  report: {
    slug: string;
    query: string;
    confidence: "high" | "medium" | "low";
    generatedAt: string;
  } | null;
  videos: ProductEvidenceVideo[];
  quotes: ProductEvidenceQuote[];
  pros: ProductEvidenceClaim[];
  cons: ProductEvidenceClaim[];
  warnings: { warning: string; severity: Severity }[];
}
