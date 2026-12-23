import Link from "next/link";
import Image from "next/image";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { headerLinkClass } from "@/components/auth/headerLinkClass";
import { themeStyle } from "@/lib/categoryThemes";
import type { CategoryTheme } from "@/lib/categoryThemes";

interface HeaderProps {
  minimal?: boolean;
  /** On a themed Category page: the Category theme the header takes its look from. */
  theme?: CategoryTheme;
}

const NAV_LINKS = [
  { label: "TVs", href: "/categories/tvs" },
  { label: "Tech", href: "/categories/tech" },
  { label: "Tech Radar", href: "/radar" },
  { label: "Saved", href: "/saved" },
] as const;

export function Header({ minimal = false, theme }: HeaderProps) {
  const themed = Boolean(theme);
  return (
    <header
      data-themed={themed ? "true" : undefined}
      style={theme ? themeStyle(theme) : undefined}
      className={
        themed
          ? "w-full border-b border-[color:var(--cat-border)] bg-[color:var(--cat-surface)] text-[color:var(--cat-text)]"
          : "w-full border-b border-border bg-background/80 backdrop-blur-sm"
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-y-2">
        {/* Logo / Brand */}
        <Link
          href="/"
          aria-label={themed ? "Deal Advisor home" : undefined}
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          {themed ? (
            // The full logo has dark lettering that disappears on dark themes: icon plus themed wordmark
            <>
              <Image
                src="/logo-mark.svg"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8"
                priority
              />
              <span className="text-xl font-extrabold tracking-tight" aria-hidden="true">
                <span className="text-[color:var(--cat-accent)]">Deal</span>
                <span className="text-[color:var(--cat-text)]">Advisor</span>
              </span>
            </>
          ) : (
            <Image
              src="/logo.svg"
              alt="Deal Advisor"
              width={32}
              height={32}
              className="h-8 w-auto"
              priority
            />
          )}
        </Link>

        {/* Store navigation */}
        <nav
          aria-label="Main"
          className="order-3 w-full sm:order-none sm:w-auto sm:flex-1 sm:ml-8 flex flex-wrap gap-x-6 gap-y-1 text-[15px]"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={headerLinkClass(themed)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Beta badge and sign-in */}
        <div className="flex items-center gap-3">
          <span
            className={
              themed
                ? "px-3 py-1 text-xs font-bold uppercase rounded-full border border-[color:var(--cat-accent)] text-[color:var(--cat-accent)]"
                : "px-3 py-1 bg-[#DBE6FF] text-[#1E3A8A] text-xs font-bold uppercase rounded-full"
            }
          >
            Beta
          </span>
          <HeaderAuth themed={themed} />
        </div>
      </div>
    </header>
  );
}
