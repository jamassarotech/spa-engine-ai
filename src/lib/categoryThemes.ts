import type { CSSProperties } from "react";

/**
 * Per-Category themes. Shared Category page components only read the --cat-* CSS variables,
 * so a new Category gets its own look by adding an entry to CATEGORY_THEMES (keyed by Category
 * slug). Unknown Categories fall back to DEFAULT_THEME.
 */
export interface CategoryTheme {
  /** Page background (colour or gradient) */
  bg: string;
  /** Raised surfaces: cards, pills */
  surface: string;
  surfaceHover: string;
  border: string;
  /** Headings and body text */
  text: string;
  textMuted: string;
  accent: string;
  /** Text colour on top of the accent */
  onAccent: string;
  /** Soft glow behind the hero */
  glow: string;
  /** Short label above the title */
  eyebrow: string;
  /** Hero headline and lead paragraph on the Category page */
  headline: string;
  lead: string;
}

export const DEFAULT_THEME: CategoryTheme = {
  bg: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceHover: "#F5F5F7",
  border: "#E5E7EB",
  text: "#111827",
  textMuted: "#6B7280",
  accent: "#2563EB",
  onAccent: "#FFFFFF",
  glow: "rgba(37, 99, 235, 0.08)",
  eyebrow: "Category",
  headline: "Find what fits.",
  lead: "Tell the agent what you need and it compares the models and the stores for you.",
};

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  // Dark cinematic showroom
  tvs: {
    bg: "#070A14",
    surface: "#0E1530",
    surfaceHover: "#222E5C",
    border: "#2B3A70",
    text: "#F1F5FF",
    textMuted: "#A8B3D1",
    accent: "#6D8BFF",
    onAccent: "#070A14",
    glow: "rgba(109, 139, 255, 0.25)",
    eyebrow: "The TV showroom",
    headline: "Find the screen for your room.",
    lead: "Samsung, LG, Sony and more. Tell the showroom agent how you watch and it compares the models and the stores for you.",
  },
  // Light silver
  tech: {
    bg: "linear-gradient(180deg, #F4F5F7 0%, #E3E6EB 100%)",
    surface: "#FFFFFF",
    surfaceHover: "#EEF0F3",
    border: "#C9CED6",
    text: "#14171C",
    textMuted: "#5B636F",
    accent: "#3A4A63",
    onAccent: "#FFFFFF",
    glow: "rgba(160, 170, 185, 0.35)",
    eyebrow: "The tech lab",
    headline: "Find the device that fits how you work.",
    lead: "Apple and other top brands. Laptops, smartphones and more. Ask the agent and it compares the models and the stores for you.",
  },
  // Neon-dark arcade: violet-black with a mint neon accent (all text pairs are at least 7:1;
  // motion is covered by the global prefers-reduced-motion rule, the theme itself has none)
  "video-games": {
    bg: "linear-gradient(180deg, #0B0614 0%, #150A26 100%)",
    surface: "#1A0F2E",
    surfaceHover: "#2A1850",
    border: "#7C58BF",
    text: "#F6F0FF",
    textMuted: "#B9A8D9",
    accent: "#3DFFA0",
    onAccent: "#07130D",
    glow: "rgba(168, 85, 247, 0.32)",
    eyebrow: "Press start",
    headline: "Find your next game or console.",
    lead: "Consoles and games. Ask the agent and it compares the prices, the reviews and what is coming.",
  },
};

export function getCategoryTheme(slug: string): CategoryTheme {
  return CATEGORY_THEMES[slug] ?? DEFAULT_THEME;
}

/** The theme as CSS variables for a wrapper element's style prop */
export function themeStyle(theme: CategoryTheme): CSSProperties {
  return {
    "--cat-bg": theme.bg,
    "--cat-surface": theme.surface,
    "--cat-surface-hover": theme.surfaceHover,
    "--cat-border": theme.border,
    "--cat-text": theme.text,
    "--cat-muted": theme.textMuted,
    "--cat-accent": theme.accent,
    "--cat-on-accent": theme.onAccent,
    "--cat-glow": theme.glow,
  } as CSSProperties;
}
