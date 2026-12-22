import Link from "next/link";
import Image from "next/image";
import { HeaderAuth } from "@/components/auth/HeaderAuth";
import { themeStyle } from "@/lib/categoryThemes";
import type { CategoryTheme } from "@/lib/categoryThemes";

interface HeaderProps {
  minimal?: boolean;
  /** On a themed Category page: the Category theme the header takes its look from. */
  theme?: CategoryTheme;
}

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        {/* Logo / Brand */}
        <Link
          href="/"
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
              <span className="text-xl font-extrabold tracking-tight">
                <span className="text-[color:var(--cat-accent)]">Deal</span>
                <span className="text-[color:var(--cat-text)]">Advisor</span>
                <span className="sr-only"> home</span>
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

        {/* Beta Badge */}
        <div className="flex items-center gap-3">
          <Link
            href="/radar"
            className={
              themed
                ? "text-sm font-medium text-[color:var(--cat-text)] hover:text-[color:var(--cat-accent)] transition-colors"
                : "text-sm font-medium text-primary hover:text-accent transition-colors"
            }
          >
            Tech Radar
          </Link>
          <span
            className={
              themed
                ? "px-3 py-1 text-sm font-medium rounded-full border border-[color:var(--cat-accent)] text-[color:var(--cat-accent)]"
                : "px-3 py-1 bg-accent/10 text-accent text-sm font-medium rounded-full border border-accent/20"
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
