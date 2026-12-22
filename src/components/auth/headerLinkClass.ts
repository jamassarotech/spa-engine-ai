/** Text link style shared by the header links: plain, or reading colours from the surrounding Category theme. */
export function headerLinkClass(themed: boolean): string {
  return themed
    ? "font-medium text-[color:var(--cat-text)] hover:text-[color:var(--cat-accent)] transition-colors"
    : "font-medium text-primary hover:text-accent transition-colors";
}
