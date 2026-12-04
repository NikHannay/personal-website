import { flushSync } from "react-dom";

// Candidate effects for theme and accent switches, all on View Transitions. The look of each
// lives in src/index.css under "Theme switch reveals"; this only places it on screen.
//   focus:   the old page drifts out of focus while the new one sharpens over it
//   feather: a soft-edged diagonal wipe sweeping away from the control
//   ripple:  a feathered circle spreading out from the control
//   blinds:  the new page slats in band by band
export const REVEALS = ["focus", "feather", "ripple", "blinds"] as const;
export type Reveal = (typeof REVEALS)[number];

const STORAGE_KEY = "theme-reveal";
const PROPS = ["--reveal-x", "--reveal-y", "--reveal-cover", "--reveal-direction"];

const readReveal = (): Reveal => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return REVEALS.find((r) => r === saved) ?? "focus";
  } catch {
    return "focus";
  }
};

let reveal: Reveal = typeof window !== "undefined" ? readReveal() : "focus";
let current: ViewTransition | undefined;

export const getReveal = () => reveal;
export const setReveal = (next: Reveal) => {
  reveal = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Choice just won't survive a reload
  }
};

// Falls back to an instant swap without View Transitions or with reduced motion
export const revealThemeChange = (origin: HTMLElement, update: () => void) => {
  const root = document.documentElement;
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }

  const { left, top, width, height } = origin.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const cover = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));

  root.dataset.reveal = reveal;
  root.style.setProperty("--reveal-x", `${x}px`);
  root.style.setProperty("--reveal-y", `${y}px`);
  root.style.setProperty("--reveal-cover", `${cover}px`);
  // Wipes travel away from the control, towards the far corner
  root.style.setProperty("--reveal-direction", `to bottom ${x > window.innerWidth / 2 ? "left" : "right"}`);

  const transition = document.startViewTransition(() => flushSync(update));
  current = transition;

  const cleanup = () => {
    if (current !== transition) return;
    delete root.dataset.reveal;
    PROPS.forEach((prop) => root.style.removeProperty(prop));
  };
  transition.ready.catch(() => {});
  transition.finished.then(cleanup, cleanup);
};
