/**
 * Offer links come from a third-party aggregator. Only plain web links may reach an href or
 * structured data: returns the URL when it is http(s), otherwise null.
 */
export function safeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** The images whose URL is a plain web link (image links come from a third-party aggregator). */
export function safeImages<T extends { url: string }>(images: T[]): T[] {
  return images.filter((image) => safeHttpUrl(image.url) !== null);
}
