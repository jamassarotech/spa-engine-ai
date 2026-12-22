import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface FilterPillsProps {
  label: string;
  allHref: string;
  /** Slug of the active option, undefined for "All" */
  active?: string;
  options: { name: string; slug: string; href: string }[];
}

/** A row of link pills: filtering is plain navigation, so it works server-side. */
export function FilterPills({ label, allHref, active, options }: FilterPillsProps) {
  const pill = (isActive: boolean) =>
    cn(
      "px-4 py-2 rounded-full text-sm font-medium border transition-smooth",
      isActive
        ? "bg-primary text-background border-primary"
        : "bg-background text-primary border-border hover:border-secondary",
    );

  return (
    <nav aria-label={`Filter by ${label}`} className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-secondary mr-2">
        {label}
      </span>
      <Link href={allHref} className={pill(!active)} aria-current={!active ? "page" : undefined}>
        All
      </Link>
      {options.map((o) => (
        <Link
          key={o.slug}
          href={o.href}
          className={pill(active === o.slug)}
          aria-current={active === o.slug ? "page" : undefined}
        >
          {o.name}
        </Link>
      ))}
    </nav>
  );
}
