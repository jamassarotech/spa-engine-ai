import type { ReactNode } from "react";
import { safeHttpUrl } from "@/lib/utils/safeUrl";

interface ExternalLinkProps {
  href: string;
  className?: string;
  children: ReactNode;
}

/**
 * A link to another site, opened in a new tab without leaking the referrer or passing on SEO weight.
 * A URL that is not a plain web link renders its text without a link.
 */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  const safe = safeHttpUrl(href);
  if (!safe) return <>{children}</>;
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer nofollow" className={className}>
      {children}
    </a>
  );
}
