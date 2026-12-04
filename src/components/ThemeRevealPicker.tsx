/// <reference types="vite/client" />
import { useState } from "react";
import { REVEALS, getReveal, setReveal, type Reveal } from "../lib/themeReveal";

// Dev-only switcher for trying the theme switch effects side by side; never ships
export const ThemeRevealPicker = () => {
  const [reveal, setLocalReveal] = useState<Reveal>(getReveal);
  if (!import.meta.env.DEV) return null;

  return (
    <div role="radiogroup" aria-label="Theme switch effect" className="fixed bottom-4 left-4 z-[60] flex items-center gap-1 rounded-full p-1 pl-3 bg-white/80 dark:bg-black/80 backdrop-blur-xl border border-black/10 dark:border-white/10 text-xs font-mono">
      <span className="text-zinc-500 dark:text-zinc-400 mr-1">Reveal</span>
      {REVEALS.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={reveal === id}
          onClick={() => {
            setReveal(id);
            setLocalReveal(id);
          }}
          className={`rounded-full px-3 py-1.5 capitalize transition-colors ${reveal === id ? "bg-black text-white dark:bg-white dark:text-black" : "text-zinc-600 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-white/10"}`}
        >
          {id}
        </button>
      ))}
    </div>
  );
};
