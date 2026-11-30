import { createContext, useContext } from "react";

export type Accent = "one" | "two" | "three" | "four";

// Colour values live in src/index.css; these classes only point at them.
export const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
  { id: "one", label: "Volt", swatch: "bg-[linear-gradient(135deg,var(--theme-1)_50%,var(--swatch-base)_50%)] group-hover:bg-[linear-gradient(135deg,var(--theme-1-hover)_50%,var(--swatch-base)_50%)]" },
  { id: "two", label: "Cyan", swatch: "bg-[linear-gradient(135deg,var(--theme-2)_50%,var(--swatch-base)_50%)] group-hover:bg-[linear-gradient(135deg,var(--theme-2-hover)_50%,var(--swatch-base)_50%)]" },
  { id: "three", label: "Pink", swatch: "bg-[linear-gradient(135deg,var(--theme-3)_50%,var(--swatch-base)_50%)] group-hover:bg-[linear-gradient(135deg,var(--theme-3-hover)_50%,var(--swatch-base)_50%)]" },
  { id: "four", label: "Orange", swatch: "bg-[linear-gradient(135deg,var(--theme-4)_50%,var(--swatch-base)_50%)] group-hover:bg-[linear-gradient(135deg,var(--theme-4-hover)_50%,var(--swatch-base)_50%)]" },
];

export const isAccent = (value: unknown): value is Accent =>
  ACCENTS.some((a) => a.id === value);

// WebGL shaders can't read CSS variables, so they get the resolved values.
export interface AccentColors {
  accent: string;
  tint: string;
}

export const DEFAULT_ACCENT_COLORS: AccentColors = { accent: "#FF6321", tint: "#FFD2B2" };

export const readAccentColors = (): AccentColors => {
  const styles = getComputedStyle(document.documentElement);
  return {
    accent: styles.getPropertyValue("--accent").trim() || DEFAULT_ACCENT_COLORS.accent,
    tint: styles.getPropertyValue("--accent-tint").trim() || DEFAULT_ACCENT_COLORS.tint,
  };
};

export const AccentContext = createContext<{
  accent: Accent;
  setAccent: (_accent: Accent) => void;
  colors: AccentColors;
}>({
  accent: "four",
  setAccent: () => {},
  colors: DEFAULT_ACCENT_COLORS,
});

export const useAccent = () => useContext(AccentContext);
