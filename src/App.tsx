/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/** 
 * Nik Hannay - Portfolio 
 * Entry Point
 */
import { motion, useScroll, useTransform, AnimatePresence, useMotionValue, useSpring, useReducedMotion, useMotionTemplate, useIsPresent, useInView, animate, easeOut } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building07,
  ChevronLeft,
  ChevronRight,
  HeartHand,
  LayersThree01,
  LayoutAlt01,
  Menu01,
  Moon01,
  PenTool02,
  Stars01,
  Sun,
  XClose
} from "@untitledui/icons";
// Untitled UI has no brand logos or quote mark, so these stay on Lucide
import { Linkedin, Quote } from "lucide-react";
import { Fragment, useRef, useState, useEffect, createContext, useContext, type MouseEvent as ReactMouseEvent, type RefObject } from "react";

import { MeshGradient } from "@paper-design/shaders-react";
import { LiquidMetalButton } from "./components/LiquidMetalButton";
import { ACCENTS, AccentContext, DEFAULT_ACCENT_COLORS, isAccent, readAccentColors, useAccent, type Accent, type AccentColors } from "./lib/accent";

// --- Theme Context ---
const ThemeContext = createContext<{ theme: string; toggleTheme: () => void }>({
  theme: 'dark',
  toggleTheme: () => {},
});

const useTheme = () => useContext(ThemeContext);

// --- Types ---
interface ProjectDetail {
  title: string;
  content: string;
  visuals?: ProjectVisual[];
  // stack: an overlapping pair that fans apart · grid: a row of three · pair: two side by side
  // compare: a before/after pair with a drag handle (first visual is "before")
  visualLayout?: 'stack' | 'grid' | 'pair' | 'compare';
  stats?: { count: number; suffix?: string; label: string }[];
  objectives?: { title: string; image: string; measures: string[] }[];
  // A strip of logos (light artwork on transparent) that scrolls slowly
  logos?: { url: string; label: string };
}

interface ProjectVisual {
  type: 'image' | 'video';
  url: string;
  poster?: string;
  caption?: string;
  // How a still image is brought to life in the case study; plain when left out
  effect?: 'drift' | 'reveal' | 'tilt' | 'float';
}

// A headline result, counted up as it scrolls into view and tied back to the objective it proves
interface ProjectOutcome {
  label: string;
  objective?: string;
  count?: number;
  prefix?: string;
  suffix?: string;
  // Shown as-is for results that aren't a number
  value?: string;
}

// What the project card reveals on hover: a muted loop and headline results
interface ProjectPreview {
  label?: string;
  video?: { src: string; poster: string };
  metrics?: { value: string; label: string }[];
}

interface Project {
  title: string;
  slug: string;
  category: string;
  image: string;
  tags: string[];
  preview?: ProjectPreview;
  // A wider image for the case study header when it differs from the card cover
  heroImage?: string;
  // The header image slowly drifts across its frame
  heroEffect?: 'drift';
  outcomes?: ProjectOutcome[];
  // Optional backdrop for the outcomes band: a photo and an outlined word
  outcomesImage?: string;
  outcomesWatermark?: string;
  description: string;
  details: ProjectDetail[];
  visuals?: ProjectVisual[];
  externalLink?: string;
  pullQuote?: string;
  attribution?: {
    text: string;
    link: string;
    linkText: string;
  };
}

// --- Components ---

// Plays only while on screen; fetches metadata/poster only until then.
const LazyVideo = ({ src, poster }: { src: string; poster?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduce) {
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      className="w-full h-full object-cover"
      controls
      muted
      loop
      playsInline
      preload="none"
    />
  );
};

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? "py-3" : "py-6"}`}>
      {/* The bar's frosted glass lives on its own layer: a blur on the nav itself would stop the menu's blur from seeing the page behind */}
      <div aria-hidden className={`absolute inset-0 -z-10 transition-all duration-500 ${scrolled ? "bg-white/80 dark:bg-black/80 backdrop-blur-xl border-b border-black/5 dark:border-white/10" : "bg-transparent border-b border-transparent"}`} />
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <a href="#" className="flex items-center group cursor-pointer">
          <span className="text-xl md:text-2xl font-sans font-bold tracking-tighter text-black dark:text-white transition-colors duration-300">
            NikHannay<span className="text-accent">.</span>
          </span>
        </a>
        
        <div className="flex items-center gap-2 md:gap-4">
          <ThemeSwatches />

          <button 
            onClick={toggleTheme}
            className="relative hidden md:flex items-center w-11 h-6 rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 transition-colors group overflow-hidden"
            aria-label="Toggle theme"
          >
            <motion.div 
              className="absolute w-4 h-4 rounded-full bg-black dark:bg-white shadow-sm flex items-center justify-center z-10"
              animate={{ x: theme === 'dark' ? 24 : 4 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              {theme === 'dark' ? <Moon01 className="w-2.5 h-2.5 text-black" /> : <Sun className="w-2.5 h-2.5 text-white" />}
            </motion.div>
            <div className="flex justify-between items-center w-full px-2 opacity-40 group-hover:opacity-60 transition-opacity">
              <Sun className="w-2.5 h-2.5 text-black dark:text-white" />
              <Moon01 className="w-2.5 h-2.5 text-black dark:text-white" />
            </div>
          </button>

          <button 
            onClick={toggleTheme}
            className="relative flex md:hidden items-center w-10 h-5 rounded-full bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/10 transition-colors group overflow-hidden"
            aria-label="Toggle theme"
          >
            <motion.div 
              className="absolute w-3 h-3 rounded-full bg-black dark:bg-white shadow-sm flex items-center justify-center z-10"
              animate={{ x: theme === 'dark' ? 22 : 4 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              {theme === 'dark' ? <Moon01 className="w-2 h-2 text-black" /> : <Sun className="w-2 h-2 text-white" />}
            </motion.div>
          </button>

          <button 
            className="text-black dark:text-white p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            {menuOpen ? <XClose /> : <Menu01 />}
          </button>
        </div>
      </div>

      {/* Menu (all breakpoints) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            id="site-menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="absolute top-full inset-x-0 max-w-7xl mx-auto px-6 pt-2 flex md:justify-end origin-top-right"
          >
            {/* Liquid glass: frosted blur, soft top highlight, hairline outline */}
            <div className="w-full md:w-64 flex flex-col p-2 rounded-3xl bg-gradient-to-b from-white/90 to-white/75 dark:bg-zinc-950/70 dark:from-white/12 dark:to-white/[0.04] backdrop-blur-3xl backdrop-saturate-150 border border-black/[0.06] dark:border-white/15 inset-shadow-[0_1px_0_rgb(255_255_255/0.7)] dark:inset-shadow-[0_1px_0_rgb(255_255_255/0.15)] shadow-2xl shadow-black/15 dark:shadow-black/60">
              <a href="#work" onClick={() => setMenuOpen(false)} className="px-4 py-3 rounded-2xl text-lg font-medium text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors">Work</a>
              <a href="#about" onClick={() => setMenuOpen(false)} className="px-4 py-3 rounded-2xl text-lg font-medium text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors">About</a>
              <a href="#contact" onClick={() => setMenuOpen(false)} className="px-4 py-3 rounded-2xl text-lg font-medium text-black dark:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors">Contact</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const BrandLogo = ({ name, domain, simpleSlug, className = "h-8", initialSrc }: { name: string, domain: string, simpleSlug: string, className?: string, initialSrc?: string }) => {
  const [src, setSrc] = useState(initialSrc || `https://logo.clearbit.com/${domain}`);
  const [loaded, setLoaded] = useState(false);
  const [errorCount, setErrorCount] = useState(0);

  const handleError = () => {
    if (errorCount === 0) {
      // Try Simple Icons as first fallback
      setSrc(`https://cdn.simpleicons.org/${simpleSlug}/717171`);
      setErrorCount(1);
    } else if (errorCount === 1) {
      // Try Google Favicon as second fallback
      setSrc(`https://www.google.com/s2/favicons?domain=${domain}&sz=128`);
      setErrorCount(2);
    } else {
      // Final fallback is text
      setSrc('');
    }
  };

  useEffect(() => {
    // If it hasn't loaded in 2 seconds, try the fallback
    const timer = setTimeout(() => {
      if (!loaded && errorCount === 0) {
        handleError();
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [loaded, errorCount]);

  return (
    <div className="relative flex items-center justify-center min-w-[140px] min-h-[48px] group">
      {src ? (
        <img 
          src={src} 
          alt={name} 
          className={`${className} w-auto object-contain grayscale-[50%] transition-all duration-700 group-hover:grayscale-0 ${loaded ? 'opacity-60 group-hover:opacity-100' : 'opacity-0'}`} 
          onLoad={() => setLoaded(true)}
          onError={handleError}
          referrerPolicy="no-referrer"
        />
      ) : (
        <span className="text-[10px] font-mono font-bold text-zinc-400 dark:text-zinc-600 uppercase tracking-[0.3em] opacity-60 group-hover:opacity-100 transition-opacity">
          {name}
        </span>
      )}
      {!loaded && src && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-4 h-px bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
        </div>
      )}
    </div>
  );
};

const ThemeSwatches = () => {
  const { accent, setAccent } = useAccent();

  return (
    <div role="radiogroup" aria-label="Accent colour" className="flex items-center gap-0.5">
      {ACCENTS.map(({ id, label, swatch }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={accent === id}
          aria-label={label}
          onClick={() => setAccent(id)}
          className={`group w-6 h-6 rounded-full border-[1.5px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-400 ${accent === id ? 'border-black dark:border-white' : 'border-transparent'}`}
        >
          <span className={`w-4 h-4 rounded-full ring-1 ring-inset ring-black/15 dark:ring-white/25 inset-shadow-sm inset-shadow-black/25 ${swatch}`} />
        </button>
      ))}
    </div>
  );
};

// Character rise behind a mask on first load (after charlie.xyz):
// each glyph springs up from below its own clip box, staggered 0.04s.
const revealChar = {
  hidden: { y: "110%" },
  visible: { y: 0, transition: { type: "spring" as const, damping: 12, stiffness: 100 } },
};

const RevealText = ({ text }: { text: string }) => (
  <>
    {text.split(" ").map((word, wi) => (
      <Fragment key={wi}>
        {wi > 0 && " "}
        <span className="inline-block whitespace-nowrap">
          {[...word].map((char, ci) => (
            // Padding with matching negative margin keeps descenders and italic overhang inside the mask
            <span key={ci} className="inline-block overflow-hidden pb-[0.15em] -mb-[0.15em] pr-[0.12em] -mr-[0.12em]">
              <motion.span className="inline-block" variants={revealChar}>{char}</motion.span>
            </span>
          ))}
        </span>
      </Fragment>
    ))}
  </>
);

type CursorMode = "pulse" | "wave" | "thinking";

// Pulse most of the time, with an occasional FigJam-style wave and a Claude-style "thinking" beat
const CURSOR_SEQUENCE: [CursorMode, number][] = [
  ["pulse", 6000],
  ["wave", 2400],
  ["pulse", 6000],
  ["thinking", 3200],
];

// Starburst in the spirit of Claude's thinking indicator, drawn in the site accent
const ThinkingSpark = () => (
  <motion.svg
    viewBox="-12 -12 24 24"
    className="w-7 h-7 text-accent"
    animate={{ rotate: 360, scale: [1, 0.8, 1] }}
    transition={{ rotate: { duration: 6, repeat: Infinity, ease: "linear" }, scale: { duration: 1.2, repeat: Infinity, ease: "easeInOut" } }}
  >
    {Array.from({ length: 12 }, (_, i) => (
      <line
        key={i}
        x1="0"
        y1={-3}
        x2="0"
        y2={i % 2 ? -8 : -11}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        transform={`rotate(${i * 30})`}
      />
    ))}
  </motion.svg>
);

// The accent glow, ripples and cursor that follow the pointer around a section.
// Touch screens have no hover, so it rests at `rest` (fractions of the section) until a finger moves it.
const CursorEffect = ({ containerRef, rest, className = "" }: { containerRef: RefObject<HTMLElement | null>; rest: { x: number; y: number }; className?: string }) => {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const [cursorMode, setCursorMode] = useState<CursorMode>("pulse");
  // Ripples only animate while the section is near the viewport
  const inView = useInView(containerRef, { margin: "200px" });
  
  const isTouch = useRef(
    typeof window !== 'undefined' && window.matchMedia("(hover: none)").matches
  );
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  const springX = useSpring(mouseX, { stiffness: 100, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 25 });

  useEffect(() => {
    const section = containerRef.current;

    if (isTouch.current && section) {
      mouseX.set(section.clientWidth * rest.x);
      mouseY.set(section.clientHeight * rest.y);
    }

    const moveTo = (clientX: number, clientY: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseX.set(clientX - rect.left);
      mouseY.set(clientY - rect.top);
    };
    const handleMouseMove = (e: MouseEvent) => moveTo(e.clientX, e.clientY);
    const handleTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) moveTo(touch.clientX, touch.clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("touchmove", handleTouch);
    };
  }, [containerRef, mouseX, mouseY, rest.x, rest.y]);

  useEffect(() => {
    if (reduceMotion) return;

    let step = 0;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      const [mode, duration] = CURSOR_SEQUENCE[step % CURSOR_SEQUENCE.length];
      setCursorMode(mode);
      step += 1;
      timer = setTimeout(advance, duration);
    };
    advance();
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <div className={`absolute inset-0 z-10 pointer-events-none overflow-hidden ${className}`}>
      {/* The main glow */}
      <motion.div 
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{ 
          x: springX, 
          y: springY,
          left: -300,
          top: -300,
          background: theme === 'dark' 
            ? 'radial-gradient(circle, color-mix(in srgb, var(--color-accent) 30%, transparent) 0%, transparent 70%)' 
            : 'radial-gradient(circle, color-mix(in srgb, var(--color-accent) 20%, transparent) 0%, transparent 70%)',
        }}
      />

      {/* Ripple Rings */}
      <AnimatePresence>
      {cursorMode === "pulse" && inView && [0, 1, 2].map((i) => (
        <motion.div
          key={i}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          className="absolute rounded-full border border-accent/30 dark:border-accent/40"
          style={{
            x: springX,
            y: springY,
            left: 0,
            top: 0,
            translateX: "-50%",
            translateY: "-50%",
          }}
          animate={{
            width: [0, 600],
            height: [0, 600],
            opacity: [0.6, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: i * 1.3,
            ease: "easeOut",
          }}
        />
      ))}
      </AnimatePresence>

      {/* Cursor Core: pulse dot, FigJam wave, or Claude thinking */}
      <AnimatePresence mode="wait">
        {cursorMode === "pulse" && (
          <motion.div 
            key="pulse"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0 }}
            className="absolute w-2 h-2 rounded-full bg-accent shadow-[0_0_15px_color-mix(in_srgb,var(--color-accent)_80%,transparent)]"
            style={{ 
              x: springX, 
              y: springY,
              left: -4,
              top: -4,
            }}
          />
        )}
        {cursorMode === "wave" && (
          <motion.div
            key="wave"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="absolute"
            style={{ x: springX, y: springY, left: 0, top: 0, translateX: "-50%", translateY: "-50%" }}
          >
            <motion.span
              role="img"
              aria-label="Waving hand"
              className="block text-[32px] leading-none select-none"
              style={{ transformOrigin: "70% 70%" }}
              animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
              transition={{ duration: 1.1, repeat: 1, ease: "easeInOut" }}
            >
              👋
            </motion.span>
          </motion.div>
        )}
        {cursorMode === "thinking" && (
          <motion.div
            key="thinking"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className="absolute flex items-center gap-2"
            style={{ x: springX, y: springY, left: -14, top: -14 }}
          >
            <ThinkingSpark />
            <motion.span
              className="text-sm font-medium bg-[linear-gradient(90deg,var(--color-zinc-400)_0%,var(--color-zinc-800)_50%,var(--color-zinc-400)_100%)] dark:bg-[linear-gradient(90deg,var(--color-zinc-500)_0%,var(--color-zinc-100)_50%,var(--color-zinc-500)_100%)] bg-[length:200%_100%] bg-clip-text text-transparent"
              animate={{ backgroundPosition: ["100% 0%", "-100% 0%"] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            >
              Thinking
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <motion.section 
      ref={containerRef} 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative min-h-svh flex flex-col items-center justify-center pt-32 pb-10 overflow-hidden bg-white dark:bg-black"
    >
      {/* Background Gradients */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[90%] h-[90%] bg-[radial-gradient(closest-side,rgba(79,70,229,0.16),transparent)]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] bg-[radial-gradient(closest-side,rgba(5,150,105,0.16),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.03)_1px,transparent_1px)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <CursorEffect containerRef={containerRef} rest={{ x: 0.75, y: 0.22 }} />

      <motion.div 
        style={{ y, opacity }}
        className="max-w-5xl mx-auto px-6 text-center relative z-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.h1
            aria-label="Systems Thinker. Design Leader."
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04, delayChildren: 0.4 } } }}
            className="text-5xl md:text-7xl lg:text-8xl font-heading font-light tracking-tight text-black dark:text-white mb-10 leading-[0.9] text-balance"
          >
            <span aria-hidden="true" className="block"><RevealText text="Systems Thinker." /></span>
            <span aria-hidden="true" className="block text-accent italic"><RevealText text="Design Leader." /></span>
          </motion.h1>
          
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-3xl mx-auto mb-14 leading-relaxed tracking-[-0.25px] font-light">
            I operate at the intersection of <span className="text-black dark:text-white font-normal">product, systems, and AI</span>. Helping companies move faster, scale smarter and turn complexity into competitive advantage.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8">
            <LiquidMetalButton href="#work" className="text-lg tracking-tight">
              Explore Projects
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </LiquidMetalButton>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="flex flex-wrap justify-center items-center gap-x-12 gap-y-8 pb-10"
          >
            {[
              { name: "McLaren", domain: "mclaren.com", simpleSlug: "mclaren", className: "h-[120px]" },
              { name: "Vodafone", domain: "vodafone.com", simpleSlug: "vodafone", className: "h-10" },
              { name: "Jaguar Land Rover", domain: "jaguarlandrover.com", simpleSlug: "jaguar", className: "h-10", initialSrc: "/media/jlr-logo.svg" },
              { name: "NAB", domain: "nab.com.au", simpleSlug: "nab", className: "h-10", initialSrc: "/media/nab-logo.svg" }
            ].map((brand) => (
              <BrandLogo 
                key={brand.name} 
                name={brand.name} 
                domain={brand.domain} 
                simpleSlug={brand.simpleSlug} 
                className={brand.className}
                initialSrc={brand.initialSrc}
              />
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

    </motion.section>
  );
};

const FeatureSection = () => {
  const { colors: accentColors } = useAccent();
  const sectionRef = useRef(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia("(max-width: 768px)").matches);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia("(max-width: 768px)").matches);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const el = containerRef.current;
    if (!el) return;

    const ro = new ResizeObserver(() => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDimensions({ width: rect.width, height: rect.height });
      }
    });
    ro.observe(el);

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1, rootMargin: "200px 0px" }
    );
    observer.observe(el);

    return () => {
      ro.disconnect();
      observer.disconnect();
    };
  }, [isMobile]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);

  const features = [
    {
      icon: LayoutAlt01,
      title: "Strategic Design",
      description: "Bridging the gap between high-level business objectives and granular user needs. I build roadmaps that design teams can actually execute.",
      color: "text-blue-600 dark:text-blue-400"
    },
    {
      icon: Stars01,
      title: "AI & Future Tech",
      description: "Integrating LLMs and generative AI into product workflows. Moving beyond chatbots to proactive, agentic interfaces.",
      color: "text-emerald-600 dark:text-emerald-400"
    },
    {
      icon: LayersThree01,
      title: "Design Systems",
      description: "Architecting scalable systems that serve as the single source of truth for both designers and developers. Focus on tokens and automation.",
      color: "text-purple-600 dark:text-purple-400"
    },
    {
      icon: PenTool02,
      title: "Product Craft",
      description: "Obsessive focus on the details. Motion, micro-interactions, and visual polish that separate good products from great ones.",
      color: "text-orange-600 dark:text-orange-400"
    }
  ];

  return (
    <section ref={sectionRef} className="pt-0 pb-20 relative z-10">
      {/* Progressive blur transition to soften the line as it covers the hero logos */}
      <div className="hidden md:block absolute top-0 left-0 right-0 h-48 -translate-y-full pointer-events-none z-20">
        <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-black via-white/50 dark:via-black/50 to-transparent" />
        <div className="absolute inset-0 backdrop-blur-xl [mask-image:linear-gradient(to_top,black,transparent)]" />
      </div>
      <div className="absolute inset-0 bg-white dark:bg-black -z-10" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Decouple the parallax from the shader container */}
        <motion.div 
          style={{ y }}
          className="relative"
        >
          <div 
            ref={containerRef}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-black/5 dark:bg-white/10 border border-black/5 dark:border-white/10 rounded-3xl overflow-hidden shadow-sm relative"
          >
            {/* Mesh Gradient Background */}
            <div className="absolute inset-0 z-0">
              {!isMobile && dimensions.width > 0 && dimensions.height > 0 && (
                <MeshGradient
                  width={dimensions.width}
                  height={dimensions.height}
                  colors={["#cccccc", "#000000", accentColors.accent]}
                  distortion={0.8}
                  swirl={0.1}
                  grainMixer={0}
                  grainOverlay={0}
                  speed={isReducedMotion || !isInView ? 0 : 1}
                />
              )}
            </div>
            
            {/* 30% Black Overlay - Reduced to make the mesh gradient pop */}
            <div className="absolute inset-0 z-10 bg-black/30 pointer-events-none" />

            {features.map((f, i) => (
              <motion.div 
                key={i} 
                whileHover="hover"
                className="p-10 bg-white/70 dark:bg-black/70 hover:bg-zinc-50/80 dark:hover:bg-zinc-950/80 md:backdrop-blur-[2px] transition-colors group relative z-20"
              >
                <motion.div 
                  variants={{
                    hover: { 
                      scale: 1.2,
                      y: -4,
                      transition: { type: "spring", stiffness: 400, damping: 10 }
                    }
                  }}
                  className={`w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center mb-8 transition-colors`}
                >
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </motion.div>
                <h3 className="text-2xl font-heading font-light text-black dark:text-white mb-4">{f.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{f.description}</p>
                <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-black/5 dark:via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ProjectCard = ({ title, category, image, tags, preview, onClick, index }: { title: string, category: string, image: string, tags: string[], preview?: ProjectPreview, onClick: () => void, index: number }) => {
  const isLeft = index % 2 === 0;
  const cardRef = useRef(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia("(max-width: 768px)").matches);
  const [canHover, setCanHover] = useState(() => typeof window !== 'undefined' && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  const [hovered, setHovered] = useState(false);
  const [overImage, setOverImage] = useState(false);
  const [inView, setInView] = useState(false);
  const [settled, setSettled] = useState(false);

  // Touch screens have no hover, so the preview plays while the card is in view
  const active = canHover ? hovered : inView;
  const playVideo = Boolean(preview?.video) && !reduceMotion;
  const panImage = settled && !preview?.video && !reduceMotion;

  // Pointer position over the image (0–1) drives the tilt; the pill trails the pointer
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const tiltX = useSpring(useTransform(pointerY, [0, 1], [3, -3]), { stiffness: 200, damping: 20 });
  const tiltY = useSpring(useTransform(pointerX, [0, 1], [-4, 4]), { stiffness: 200, damping: 20 });
  const pillX = useSpring(0, { stiffness: 250, damping: 25 });
  const pillY = useSpring(0, { stiffness: 250, damping: 25 });
  const progress = useMotionValue(0);

  // Re-render only when the breakpoint flips, not on every resize event
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = frameRef.current;
    if (canHover || !el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [canHover]);

  // The entering motion runs for 400ms before the preview settles in
  useEffect(() => {
    if (!active) {
      setSettled(false);
      return;
    }
    const timer = setTimeout(() => setSettled(true), 400);
    return () => clearTimeout(timer);
  }, [active]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !playVideo) return;
    if (!settled) {
      video.pause();
      return;
    }
    video.currentTime = 0;
    progress.set(0);
    video.play().catch(() => {});
    let frame = 0;
    const tick = () => {
      if (video.duration) progress.set(video.currentTime / video.duration);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [settled, playVideo, progress]);

  const trackPointer = (e: ReactMouseEvent<HTMLDivElement>, jump = false) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    pointerX.set(x / rect.width);
    pointerY.set(y / rect.height);
    // Keep the pill inside the frame so it isn't clipped at the right and bottom edges
    const pill = { x: Math.min(x + 16, rect.width - 168), y: Math.min(y + 16, rect.height - 52) };
    if (jump) {
      pillX.jump(pill.x);
      pillY.jump(pill.y);
    } else {
      pillX.set(pill.x);
      pillY.set(pill.y);
    }
  };

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "center center"]
  });
  // Smooth the raw scroll so the cards glide rather than step with each wheel tick
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Cards start grouped toward the centre and fan out to their columns, easing across the whole journey.
  // Mobile and reduced motion skip the fan-out.
  const fan = !isMobile && !reduceMotion;
  const ease = { ease: easeOut };
  const x = useTransform(scrollProgress, [0, 1], [isLeft ? 60 : -60, 0], ease);
  const rotate = useTransform(scrollProgress, [0, 1], [isLeft ? -2 : 2, 0], ease);
  const scale = useTransform(scrollProgress, [0, 1], [0.9, 1], ease);
  const y = useTransform(scrollProgress, [0, 1], [100, 0], ease);
  const opacity = useTransform(scrollProgress, [0, 0.4], [0, 1]);

  return (
    // Unmoved wrapper, so the scroll is measured from the card's resting position
    <div ref={cardRef}>
    <motion.div
      style={fan ? { x, opacity, scale, rotate, y } : undefined}
      className="will-change-transform"
    >
    {/* The hover lift lives on its own layer so it never fights the scroll transforms */}
    <motion.div
      whileHover={isMobile || reduceMotion ? undefined : { y: -12, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
      className="group cursor-pointer"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
    <motion.div
      ref={frameRef}
      onMouseEnter={(e) => { trackPointer(e, true); setOverImage(true); }}
      onMouseMove={(e) => trackPointer(e)}
      onMouseLeave={() => { pointerX.set(0.5); pointerY.set(0.5); setOverImage(false); }}
      style={canHover && !reduceMotion ? { rotateX: tiltX, rotateY: tiltY, transformPerspective: 1000 } : undefined}
      className={`relative aspect-[16/10] rounded-2xl overflow-hidden border bg-zinc-100 dark:bg-zinc-900 mb-6 transition-[border-color,box-shadow] duration-700 ${active ? "border-accent/30 shadow-[0_32px_64px_-24px_color-mix(in_oklab,var(--accent)_30%,transparent)]" : "border-black/5 dark:border-white/10 shadow-sm"}`}
    >
      <motion.img
        src={image}
        alt={title}
        loading="lazy"
        initial={false}
        animate={panImage ? { scale: [1.05, 1.12], x: ["0%", "-3%"] } : { scale: active && !reduceMotion ? 1.05 : 1, x: "0%" }}
        transition={panImage ? { duration: 8, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" } : { duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-full object-cover"
        referrerPolicy="no-referrer"
      />
      {playVideo && preview?.video && (
        <motion.video
          ref={videoRef}
          src={preview.video.src}
          poster={preview.video.poster}
          aria-hidden
          muted
          loop
          playsInline
          preload="none"
          initial={false}
          animate={{ opacity: settled ? 1 : 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0 w-full h-full object-cover scale-105 pointer-events-none"
        />
      )}
      {/* One accent light sweep as the card lifts, like light catching a print */}
      {!reduceMotion && (
        <motion.div
          aria-hidden
          initial={false}
          animate={{ x: active ? "100%" : "-100%" }}
          transition={active ? { duration: 0.6, ease: [0.16, 1, 0.3, 1] } : { duration: 0 }}
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(115deg,transparent_28%,rgb(255_255_255/0.1)_40%,color-mix(in_oklab,var(--accent)_30%,transparent)_48%,rgb(255_255_255/0.1)_56%,transparent_68%)]"
        />
      )}
      <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t from-black/30 to-transparent to-50% transition-opacity duration-700 ${active && !settled ? "opacity-100" : "opacity-0"}`} />
      <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t from-black/80 via-black/30 via-38% to-transparent to-62% transition-opacity duration-700 ${settled ? "opacity-100" : "opacity-0"}`} />
      <AnimatePresence>
        {settled && (
          <motion.div
            key="preview"
            initial="hidden"
            animate="show"
            exit="hidden"
            className="absolute inset-0 pointer-events-none"
          >
            {playVideo && preview?.label && (
              <motion.div
                variants={{ hidden: { opacity: 0, y: reduceMotion ? 0 : -8 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 border border-white/10 backdrop-blur-xl"
              >
                <span className="w-2 h-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                <span className="text-[10px] font-mono text-white uppercase tracking-[0.2em]">Live preview · {preview.label}</span>
              </motion.div>
            )}
            {preview?.metrics && (
              <div className="absolute left-4 bottom-5 flex gap-2">
                {preview.metrics.map((metric, i) => (
                  <motion.div
                    key={metric.label}
                    variants={{
                      hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
                      show: { opacity: 1, y: 0, transition: reduceMotion ? { duration: 0.3 } : { type: "spring", stiffness: 300, damping: 24, delay: 0.1 + i * 0.08 } }
                    }}
                    className="flex flex-col px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 backdrop-blur-xl"
                  >
                    <span className="text-[22px] font-heading font-light leading-none text-white">{metric.value}</span>
                    <span className="mt-1.5 text-[9px] font-mono text-zinc-300 uppercase tracking-[0.15em]">{metric.label}</span>
                  </motion.div>
                ))}
              </div>
            )}
            {playVideo && (
              <motion.div
                variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
                className="absolute left-0 right-0 bottom-0 h-[3px] bg-white/10"
              >
                <motion.div style={{ scaleX: progress }} className="h-full bg-accent origin-left" />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {canHover && !reduceMotion && settled && overImage && (
          <motion.div
            key="pill"
            style={{ x: pillX, y: pillY }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="absolute top-0 left-0 flex items-center gap-1.5 pl-3.5 pr-2.5 py-2 rounded-full bg-accent text-accent-contrast text-[13px] font-medium whitespace-nowrap pointer-events-none shadow-[0_12px_32px_-8px_color-mix(in_oklab,var(--accent)_30%,transparent)]"
          >
            View case study
            <ArrowUpRight className="w-4 h-4" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
    <div className="flex justify-between items-start gap-4">
      <div>
        <p className={`text-[10px] font-mono uppercase tracking-[0.2em] mb-2 transition-colors duration-500 ${active ? "text-accent" : "text-zinc-500"}`}>{category}</p>
        <h3 className="text-2xl font-heading font-light text-black dark:text-white">{title}</h3>
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        {tags.map(tag => (
          <span key={tag} className="px-2 py-1 rounded bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-[9px] font-mono text-zinc-500 uppercase whitespace-nowrap">{tag}</span>
        ))}
      </div>
    </div>
  </motion.div>
  </motion.div>
  </div>
  );
};

const SITE_TITLE = "Nik Hannay • Head of Design Systems";

const projectFromPath = (path: string) => {
  const slug = path.match(/^\/work\/([^/]+)\/?$/)?.[1];
  return PROJECTS.find((p) => p.slug === slug) ?? null;
};

// Each case study opens at /work/<slug>, so it can be linked to and shared directly
const PROJECTS: Project[] = [
  {
    title: "NAB: Unifying design at enterprise scale",
    slug: "nab-elevate-design-system",
    category: "Design System",
    image: "/media/elevate-design-system.webp",
    tags: ["Design Systems", "Enterprise"],
    preview: {
      label: "Token swap",
      video: { src: "/media/token-swap-theming.mp4", poster: "/media/token-swap-theming-poster.webp" },
      metrics: [
        { value: "−50%", label: "Sign-up time" },
        { value: "100k+", label: "Component reuses" }
      ]
    },
    description: "Head of Design Systems · National Australia Bank · Digital, Data & AI\n\nWhen I joined the Elevate design system program at NAB, the scale of the problem was immediately clear. Across one of Australia's largest banks, serving 8.5 million customers, product teams had been solving the same design problems independently for years. The result was 65 distinct onboarding pathways, several component libraries (some nearly a decade old), and a design environment where a single change to a progress indicator could take days to resolve across dozens of files. Inconsistency wasn't just a craft problem. In a regulated financial environment, it was a compliance risk.\n\nThe strategic directive from our Chief Design Officer was simple: one way to do any one thing. My role was to make that real.",
    details: [
      { 
        title: "Building Elevate", 
        content: "The system we created, Elevate, is built on Figma Enterprise and extends Brad Frost's atomic design methodology with a layer of fully-composed, logic-bearing components we call 'machines'. Each machine encodes every state, validation rule, error path, and responsive behaviour its context requires. Teams drop them into any product flow without rebuilding from scratch. The distinction matters: these aren't static pattern library entries. They're functional design units that carry intent. Governance was built into the architecture from the start. Published libraries mean a core component update propagates instantly to every consuming file.",
        visuals: [
          {
            type: 'video',
            url: "/media/machines-in-action.mp4",
            poster: "/media/machines-in-action-poster.webp",
            caption: "Architecture: The evolution from Shells to Machines to Molecules"
          },
          {
            type: 'video',
            url: "/media/reusable-components.mp4",
            poster: "/media/reusable-components-poster.webp",
            caption: "The core Elevate design system component library"
          }
        ]
      },
      { 
        title: "Theming at scale", 
        content: "One of the more complex challenges was supporting NAB's white-label portfolio including Kogan Money, Qantas Money, and Bank of Queensland without duplicating work across teams. Figma Variables solved this cleanly. Each machine reads a small set of tokens for colour, typography, and corner radii. Switching brands is a token swap. What previously took weeks of bespoke design work now takes hours, and every white-label product stays in sync with the parent system automatically.",
        visuals: [
          {
            type: 'image',
            url: "/media/white-label-brands.webp",
            caption: "Multi-brand scaling: White-labeling via token-driven Figma Variables"
          },
          {
            type: 'video',
            url: "/media/token-swap-theming.mp4",
            poster: "/media/token-swap-theming-poster.webp",
            caption: "Tokens in action: Real-time brand switching across the portfolio"
          }
        ]
      },
      { 
        title: "Closing the handoff gap", 
        content: "Before Elevate, design-to-development handoff was manual and lossy: files attached to emails, specs maintained separately, and roughly half of our team's capacity spent checking builds against designs rather than advancing them. With Figma as a single end-to-end flows file, up to 80 people now work in context simultaneously. Developers inspect spacing, tokens, and component properties directly in Dev Mode and copy code-ready values without a meeting.",
        visuals: [
          {
            type: 'image',
            url: "/media/dev-mode-screen.webp",
            caption: "Developer inspection: Bridging the gap with logic-bearing components in Figma"
          },
          {
            type: 'image',
            url: "/media/dev-mode-spacing.webp",
            caption: "Precision handoff: Token-driven spacing and layout inspection"
          }
        ]
      },
      { 
        title: "Outcomes", 
        content: "The redesigned onboarding experience delivered measurable results for customers and teams alike. Sign-up time dropped by 50%. Form fields were reduced by 70%, removing friction at the most critical point in the customer relationship. In the first year, Elevate's libraries were used over 100,000 times across NAB: each reuse a designer-day redirected toward harder, more valuable problems. Over 200 designers now work from a single system.",
        visuals: [
          {
            type: 'video',
            url: "/media/homepage.mp4",
            poster: "/media/homepage-poster.webp",
            caption: "The unified onboarding experience in action"
          }
        ]
      },
      { 
        title: "What's next", 
        content: "Elevate is not a finished artefact, it's an evolving capability. Code Connect and Figma MCP are now integrated, connecting design tokens directly into engineering workflows and significantly reducing the back-and-forth between disciplines. The next frontier is agentic workflows: using AI to automate repeatable design and delivery tasks, reduce manual overhead across the system, and free the team to focus on higher-order problems.",
        visuals: [
          {
            type: 'image',
            url: "/media/elevate-design-system.webp",
            caption: "The roadmap for Elevate: From design system to design platform"
          }
        ]
      }
    ],
    pullQuote: "Figma provides us with a single canvas for collaboration, ensuring design intent is communicated accurately and enhancing the quality of our handover experience. It also enables us to visually showcase the value design provides to the broader business.",
    attribution: {
      text: "This work was featured by Figma as a customer story.",
      link: "https://www.figma.com/customers/design-once-reuse-everywhere-how-nab-unified-design-at-enterprise-scale-with-figma/",
      linkText: "Read the original article"
    }
  },
  {
    title: "Once For All: Launching a construction Marketplace",
    slug: "once-for-all-marketplace",
    category: "Product Design",
    image: "/media/ofa-marketplace-screens.webp",
    tags: ["Marketplace", "Construction", "SaaS"],
    preview: {
      metrics: [
        { value: "£1B", label: "Projects procured" },
        { value: "14,000+", label: "Suppliers engaged" }
      ]
    },
    heroImage: "/media/ofa-cranes-skyline.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/ofa-crane-building.webp",
    outcomesWatermark: "Marketplace",
    outcomes: [
      { prefix: "£", count: 1, suffix: "B", label: "Worth of projects procured since launch", objective: "Change perception" },
      { count: 14000, suffix: "+", label: "Suppliers engaged", objective: "Enhance visibility" },
      { count: 150, label: "Work packages published", objective: "Seamless procurement" },
      { count: 5000, suffix: "+", label: "Invites sent to suppliers", objective: "Optimise engagement" },
      { value: "Self-adopted", label: "Buyers adopted it without sales support, bringing suppliers onto the platform with them", objective: "Adoption rate" },
      { value: "“Best in Class”", label: "How the Marketplace was assessed at the sale of the company", objective: "Platform value" }
    ],
    description: "Head of Design · Once For All · Supply Chain Management\n\nConstruction runs on its supply chain, but finding, vetting and inviting the right suppliers was slow, manual and opaque. Main contractors were juggling spreadsheets and email chains to fill work packages, while smaller suppliers struggled to be seen at all.\n\nI led a strategic initiative to elevate Once For All's Supply Chain Management offering by launching the Marketplace to its user base. The Marketplace lets buyers publish procurement notices to suppliers and subcontractors already vetted against specific criteria: project needs, customer requirements or company compliance policies. The goal was to help users win more tender bids, increase productivity, beat the skills shortage, maximise profitability and improve supply chain relations.",
    details: [
      {
        title: "Objectives",
        content: "We set four objectives, each paired with the measures we would use to judge success. Every result in the outcomes above maps back to one of them.",
        objectives: [
          { title: "Seamless procurement", image: "/media/ofa-objective-procurement.webp", measures: ["Adoption rate", "Published opportunities"] },
          { title: "Enhance visibility", image: "/media/ofa-objective-visibility.webp", measures: ["Interaction metrics", "Supplier satisfaction"] },
          { title: "Optimise engagement", image: "/media/ofa-objective-engagement.webp", measures: ["Interaction metrics", "Bid submission rate"] },
          { title: "Change perception", image: "/media/ofa-objective-perception.webp", measures: ["Platform value metrics", "Case studies"] }
        ]
      },
      {
        title: "Research and discovery",
        content: "The Marketplace had two very different audiences. Buyers (main contractors, surveyors and project managers) needed to fill work packages quickly and compliantly. Suppliers (subcontractors and smaller organisations) needed a fair way to be found and to win work. I got to know both through workshops, interviews, surveys and additional engagements.",
        visualLayout: 'pair',
        visuals: [
          { type: 'image', url: "/media/ofa-users-buyers.webp", caption: "Buyers · Main contractors, surveyors and project managers" },
          { type: 'image', url: "/media/ofa-users-suppliers.webp", caption: "Suppliers · Subcontractors and smaller organisations" }
        ],
        logos: { url: "/media/ofa-client-logos.webp", label: "Buyers we designed with" }
      },
      {
        title: "Synthesis and evidence",
        content: "Every session was recorded and synthesised. Heatmaps showed where attention really went, and findings were played back to stakeholders as prioritised requirements that shaped the roadmap.",
        stats: [
          { count: 22, label: "Usability tests conducted" },
          { count: 23, label: "Hours of footage analysed" },
          { count: 540, label: "Highlights gathered" },
          { count: 110, label: "Insights generated" }
        ],
        visualLayout: 'grid',
        visuals: [
          { type: 'image', url: "/media/ofa-research-heatmap-navigation.webp", caption: "Where attention went on the portal navigation" },
          { type: 'image', url: "/media/ofa-research-heatmap-compliance.webp", caption: "Heatmap of the compliance dashboard" },
          { type: 'image', url: "/media/ofa-research-synthesis.webp", caption: "Findings played back as prioritised requirements" }
        ]
      },
      {
        title: "Mapping user flows",
        content: "I mapped requirements across every stage of procurement, from pipeline and expression of interest through RFI, ITT and award to post-award. Mapping user flows then let me visualise each user type's journey end to end. It kept navigation cohesive and surfaced the critical touchpoints for each feature, so we could prioritise and optimise the functionality that mattered most.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-requirements-board.webp",
            caption: "Requirements mapped across every procurement stage, from pipeline to post-award",
            effect: 'reveal'
          },
          {
            type: 'image',
            url: "/media/ofa-user-flows.webp",
            caption: "Mapping the end-to-end flow for completing a procurement stage",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "From wireframe to final design",
        content: "Wireframes captured and played back the requirements gathered across multiple workshops, along with wireflows and error scenarios. Testing early at low fidelity kept users focused on content and navigation rather than brand and interaction. The buyer's supplier-matching view shows how far each screen travelled before launch.",
        visualLayout: 'compare',
        visuals: [
          { type: 'image', url: "/media/ofa-compare-wireframe.webp", caption: "Wireframe" },
          { type: 'image', url: "/media/ofa-objective-procurement.webp", caption: "Final" }
        ]
      },
      {
        title: "High-fidelity design and prototyping",
        content: "High-fidelity prototypes gave a realistic preview of the final product, which proved invaluable when playing designs back to users and wider stakeholders. They also built a shared understanding between design, engineering and product. Every flow was designed in English and French, every screen was tested against WCAG AA, and designing the final solution gave me the opportunity to build new components for a new design system.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-hifi-opportunity.webp",
            caption: "A supplier's view of a published opportunity, with matched work categories",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-hifi-screens.webp",
            caption: "Finding, inviting and managing suppliers across the buyer journey",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-dev-mode-handoff.webp",
            caption: "Developer handoff in Figma Dev Mode, including the French-language variant",
            effect: 'drift'
          }
        ]
      },
      {
        title: "Testing and refinement",
        content: "User testing gave us honest insight into user behaviour, preferences and pain points. Prototypes were tested unmoderated in Maze, SUPR-Q surveys measured perceived usability, and individual sessions with buyers helped me optimise flows and prioritise features based on genuine user needs. We kept that loop going for every new feature request after launch, so the product grew organically while staying attuned to users' changing expectations.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-testing-maze-prototype.webp",
            caption: "Unmoderated prototype testing in Maze",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-testing-supr-q.webp",
            caption: "SUPR-Q survey results measuring perceived ease of use",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Introducing Prime",
        content: "The components created for the Marketplace became the foundation of Prime, a design system I designed from scratch and rolled out successfully across the organisation. Prime gave every team an end-to-end design language, from brand and foundations to components, patterns and resources, so products across the platform could be built consistently and intuitively.",
        visualLayout: 'stack',
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-prime-design-system.webp",
            caption: "The Prime Design System site: brand, foundations, components and patterns"
          },
          {
            type: 'image',
            url: "/media/ofa-prime-launch.webp",
            caption: "Launching Prime to the wider organisation through the Design Team hub"
          }
        ]
      },
      {
        title: "Reflection",
        content: "Looking back, I would incentivise the supplier user base earlier and avoid presenting wireframes to certain audiences. The key learnings: collaboration is key, always prioritise user needs, iterate, iterate, iterate, and take the users with you on the journey.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-marketplace-laptop.webp",
            caption: "The Marketplace in use: tracking an opportunity from interest to tender response",
            effect: 'float'
          }
        ]
      }
    ]
  },
  {
    title: "Serendata Insight",
    slug: "serendata-insight",
    category: "Enterprise SaaS",
    image: "/media/sd-product-ui.webp",
    tags: ["SaaS", "Branding", "Data"],
    preview: {
      metrics: [
        { value: "4", label: "Beta clients" },
        { value: "124", label: "Published screens" }
      ]
    },
    heroImage: "/media/sd-mobile.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/sd-closing.webp",
    outcomesWatermark: "Insight",
    outcomes: [
      { count: 4, label: "Successful beta clients", objective: "Simpler, smarter delivery" },
      { count: 124, label: "Published screens", objective: "Single source of truth" },
      { count: 18, label: "Component types", objective: "Design system" },
      { count: 7, label: "Established patterns", objective: "Design system" },
      { value: "Funded", label: "Approved for the next round of funding", objective: "Business case" },
      { value: "A new USP", label: "Gave a consulting firm a unique selling point, revolutionising how it delivers change", objective: "Continuous improvement" }
    ],
    description: "Brand, web and product design · Serendata, part of the Sysdoc Group · Launched September 2021\n\nLarge transformation programmes were being run across sprawling, disconnected spreadsheets. Change consultants spent their days copying data between Excel and PowerPoint, and key insight only surfaced once things had started to go wrong.\n\nSerendata set out to change that. I took the business from a blank page to launch: the brand, the website and Insight, a data-rich platform that monitors how change is being received. Insight gives teams a single source of truth, and its insight engine recommends decisions based on the data captured.",
    details: [
      {
        title: "Project goals",
        content: "Enable Sysdoc consultants to work in a simpler, smarter way to deliver change programmes. Remove the need for spreadsheet maintenance during delivery and provide significant insights instead. Capture and benchmark data for future use, creating opportunities for continuous improvement."
      },
      {
        title: "Creating a brand",
        content: "The Serendata logo is a minimalist combination mark, crisp and efficient. Its accent is made up of multiple data points forming a target, representing the process of identifying insights from multiple sources. The primary palette captures the excitement of what data can do when used intelligently, and the clean, timeless sans serif uses two weights to emphasise a data-focused organisation.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-brand-guidelines.webp",
            caption: "Brand guidelines: logo, colour, values, photography and applications",
            effect: 'drift'
          }
        ]
      },
      {
        title: "Meet the target audience",
        content: "I identified and created five key personas, from C-suite to change analyst, summarising each user's needs, frustrations, goals and current tools. Focusing on a small set of distinct people helped the whole product team build empathy for who we were designing for, and stopped us trying to design for everyone.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-personas.webp",
            caption: "Five personas, from CEO and Transformation Director to Change Analyst",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Wireframing the solution",
        content: "Wireframes captured and played back the initial requirements gathered across multiple workshops. Early testing drove key insights, keeping users focused on content and navigation rather than brand and interaction.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-wireframes.webp",
            caption: "Wireframes for change impact capture and the project dashboard",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Mapping user flows",
        content: "Mapping user flows helped optimise the overall navigation, while highlighting opportunities for improvement. They also became a useful way to communicate with project stakeholders and developers.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-user-flows.webp",
            caption: "The Change Analyst's journey, from project dashboard to impacts, actions and reporting",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Crafting the UI",
        content: "The core UI is built from three layers: foundations, components and patterns. Each reflects the brand and its design principles of clean, authentic and distinct, with heavy consideration given to accessibility for a global, engaging end-to-end experience.",
        visualLayout: 'stack',
        visuals: [
          {
            type: 'image',
            url: "/media/sd-final-screens.webp",
            caption: "Programme overview and stakeholder sentiment"
          },
          {
            type: 'image',
            url: "/media/sd-product-ui.webp",
            caption: "Insight's dashboards for impacts, stakeholders and programmes"
          }
        ]
      },
      {
        title: "Building a design system",
        content: "Foundations, components and patterns were documented in a single system, from colour and typography with accessibility guidance through to every button state. It let a small team ship a large, consistent product quickly.",
        stats: [
          { count: 18, label: "Component types" },
          { count: 7, label: "Established patterns" },
          { count: 124, label: "Published screens" },
          { count: 5, label: "Personas designed for" }
        ],
        visuals: [
          {
            type: 'image',
            url: "/media/sd-design-system.webp",
            caption: "Components, colour palette and typography in the Insight design system",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Launching Insight",
        content: "The first challenge in designing Serendata's web app and website was bringing the new brand to life, balancing style with a sleek, efficient experience. The second was organising all of Insight's foundations, components and patterns into a product that felt seamless and intuitive.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-website.webp",
            caption: "The Serendata website, launched alongside Insight",
            effect: 'tilt'
          }
        ]
      }
    ]
  },
  {
    title: "McLaren: The Learning Hub",
    slug: "mclaren-learning-hub",
    category: "Product Design",
    image: "/media/mc-cover.webp",
    tags: ["EdTech", "UX", "Mobile"],
    preview: {
      metrics: [
        { value: "Winner", label: "Personnel Today 2018" },
        { value: "+55%", label: "Completion rate" }
      ]
    },
    heroImage: "/media/mc-hero.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/mc-hero.webp",
    outcomesWatermark: "Learning",
    outcomes: [
      { prefix: "+", count: 55, suffix: "%", label: "Increase in completion rates within six months of rollout", objective: "Improve visibility of learning" },
      { count: 70, suffix: "%", label: "Of employees felt responsible for their own career within eight weeks, up from 67%", objective: "Ownership of careers" },
      { prefix: "+", count: 5, suffix: "%", label: "More employees felt they had the right opportunities to learn and grow", objective: "Modern ways of learning" },
      { count: 100, suffix: "%", label: "Of managers on the Management Excellence Programme said it would help them perform better", objective: "Stronger leadership" },
      { value: "Winner", label: "Excellence in Learning and Development, Personnel Today Awards 2018", objective: "Industry recognition" }
    ],
    description: "Lead Designer · McLaren Group · Learning and development\n\nMcLaren had always invested in learning, but its own people analytics showed that a traditional approach wasn't delivering the results it wanted. Its research found that personal development was the most important employment factor for 18 to 34 year olds, exactly the talent McLaren needed for its pipeline.\n\nI led the design of The Learning Hub, launched as the McLaren Learning Campus: a mobile-ready platform where employees across every McLaren business can find learning from multiple sources, complete personal capability assessments and connect with mentors. It went on to win the Excellence in Learning and Development Award at the Personnel Today Awards 2018.",
    details: [
      {
        title: "Project goals",
        content: "Shift McLaren's workplace culture towards modern ways of learning. Improve the visibility of everything the business offers, across a global, distributed workforce. And encourage employees to take ownership of their own careers, rather than waiting for development to be handed to them."
      },
      {
        title: "One campus for every McLaren business",
        content: "McLaren is several businesses under one roof: the Technology Group, F1 Racing, Applied Technologies and Marketing, plus its STEM outreach. The Hub gives each a home of its own within one shared experience, with a programme catalogue, programmes people have registered interest in, and search across everything. It works on any device, wherever and whenever suits the employee.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-landing.webp",
            caption: "The Learning Hub home: every McLaren business, registered programmes and the programme catalogue",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Learning from the people who do it",
        content: "Each business area introduces itself through video and staff profiles, and a dedicated mentoring section lets employees gain insight directly from McLaren's business leaders. Real-time discussion and social learning connect people who would otherwise never meet, so knowledge travels across teams and sites.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-f1-page.webp",
            caption: "The F1 Racing area: video introductions, staff profiles, quick links and FAQs",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Blended learning in every programme",
        content: "Each programme page brings online and in-person learning together: a video overview, recommended modules to work through at your own pace, and face-to-face workshops that can be booked straight from the page. People can start on their phone between meetings and finish in a workshop with their peers.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-programme-page.webp",
            caption: "A programme page: video overview, recommended modules and bookable face-to-face workshops",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Management Excellence Programme",
        content: "Programmes like Management Excellence bring together objectives, content and a personal capability assessment. Completing the assessment generates a report that maps strengths across areas such as managing self, team management, problem solving and managing change, with clear next steps to discuss with a line manager.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-management-programme.webp",
            caption: "A programme page with its objectives and the generated capability report",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "My role",
        content: "As Lead Designer I owned the experience end to end: user research with employees across the business, the mobile UX, the gamification strategy that encouraged people to keep progressing, and the interface itself, from the campus home to programme pages and assessment reports."
      }
    ],
    attribution: {
      text: "This work won the Excellence in Learning and Development Award at the Personnel Today Awards 2018.",
      link: "https://www.personneltoday.com/hr/personnel-today-awards-2018-excellence-in-learning-and-development/",
      linkText: "Read the award write-up"
    }
  }
];

const Work =({ onProjectClick }: { onProjectClick: (_p: Project) => void }) => {
  return (
    <section id="work" className="pt-10 pb-40 bg-white dark:bg-black">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-12"
        >
          <div className="max-w-2xl">
            <h2 className="text-5xl md:text-7xl font-heading font-light text-black dark:text-white mb-8 tracking-tight">Selected <br /><span className="text-accent italic">Artefacts</span></h2>
            <p className="text-zinc-500 text-lg leading-relaxed">
              A curated selection of work showcasing Enterprise SaaS products, scalable design systems, branding and strategic product thinking.
            </p>
          </div>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-24">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={i} {...p} index={i} onClick={() => onProjectClick(p)} />
          ))}
        </div>
      </div>
    </section>
  );
};

const Experience = () => {
  return (
    <section id="about" className="py-20 bg-zinc-50 dark:bg-zinc-950 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-black/5 dark:via-white/10 to-transparent" />
      <div className="max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-20"
        >
          <div className="lg:col-span-7">
            <h2 className="text-4xl md:text-6xl font-heading font-light text-black dark:text-white mb-12 tracking-tight">The Philosophy</h2>
            <div className="space-y-8 text-zinc-600 dark:text-zinc-400 text-lg md:text-xl font-light leading-relaxed">
              <p>
                I lead design at the intersection of <span className="text-black dark:text-white font-normal">product, systems, and AI</span>, building teams, platforms, and experiences that scale.
              </p>
              <p>
                I've built design functions from the ground up, helped scale organisations to <span className="text-black dark:text-white font-normal">250+ designers</span>, and delivered products that have reached enterprise adoption and successful exit.
              </p>
              <p>
                My focus is creating the conditions for teams to do their best work through strong systems, clear direction, and a deep understanding of how design drives business outcomes.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
                <div>
                  <h4 className="text-black dark:text-white font-heading font-light text-lg mb-3">Product Strategy</h4>
                  <p className="text-sm leading-relaxed">Partnering with leaders to define product vision and roadmap alignment.</p>
                </div>
                <div>
                  <h4 className="text-black dark:text-white font-heading font-light text-lg mb-3">Design Systems</h4>
                  <p className="text-sm leading-relaxed">Building scalable AI-optimised design systems that enable teams to ship faster.</p>
                </div>
                <div>
                  <h4 className="text-black dark:text-white font-heading font-light text-lg mb-3">Team Development</h4>
                  <p className="text-sm leading-relaxed">Mentoring designers and building collaborative design cultures.</p>
                </div>
              </div>
            </div>
            
            <div className="mt-20 grid grid-cols-2 sm:grid-cols-3 gap-12">
              <div>
                <p className="text-5xl font-heading font-light text-black dark:text-white mb-2">15+</p>
                <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Years of Craft</p>
              </div>
              <div>
                <p className="text-5xl font-heading font-light text-black dark:text-white mb-2">50+</p>
                <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Products Shipped</p>
              </div>
              <div>
                <p className="text-5xl font-heading font-light text-black dark:text-white mb-2">7</p>
                <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">International Awards</p>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-5 space-y-6">
            <div className="p-8 rounded-3xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5">
              <h4 className="text-black dark:text-white font-heading font-light text-lg mb-6 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center">
                  <HeartHand className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                Core Values
              </h4>
              <div className="space-y-4">
                {[
                  { name: "Accountability", desc: "Take responsibility for everything you do." },
                  { name: "Be Daring", desc: "Progress requires courage and taking risks." },
                  { name: "Innovation", desc: "Improvement comes from curiosity." },
                  { name: "Honesty", desc: "Transparency builds trust and stronger teams." },
                  { name: "Positivity", desc: "Optimism helps you adapt and move forward." }
                ].map((value, i) => (
                  <div key={i} className="group cursor-default">
                    <p className="text-sm text-zinc-600 dark:text-zinc-300 font-medium group-hover:text-black dark:group-hover:text-white transition-colors">{value.name}</p>
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono uppercase leading-relaxed">{value.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5">
              <h4 className="text-black dark:text-white font-heading font-light text-lg mb-6 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center">
                  <Building07 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                Industries
              </h4>
              <div className="flex flex-wrap gap-2">
                {["Automotive", "Banking", "Construction", "Defence", "Energy", "Music", "Sport"].map(industry => (
                  <span key={industry} className="px-3 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 text-[10px] text-zinc-500 font-mono uppercase tracking-wider">{industry}</span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "Nik has the rare combination of strategic clarity and hands-on craft. He leads by example, sets a high bar for quality, and consistently turns complexity into simple, scalable solutions.",
    author: "Lance Thornswood",
    role: "Chief Design Officer, National Australia Bank (NAB)",
    avatar: "/media/lance-t.webp"
  },
  {
    quote: "What truly sets Nik apart is his strong leadership skills. He has a unique ability to inspire and motivate the team. He is a great communicator and always ensured that the design team was aligned with the project's objectives.",
    author: "Anthony Choren",
    role: "Senior Product Designer, Once For All (OFA)",
    avatar: "/media/anthony-c.webp"
  }
];

const TESTIMONIAL_SECONDS = 8;
// Long ease-outs with no overshoot keep the deck soft as cards change
const deckEase = { duration: 0.9, ease: [0.16, 1, 0.3, 1] } as const;
const deckExit = { duration: 0.7, ease: [0.4, 0, 0.2, 1] } as const;

const TestimonialCard = ({ testimonial, direction, hovered, onSwipe, onHeight }: {
  testimonial: Testimonial;
  direction: number;
  hovered: boolean;
  onSwipe: (_direction: number) => void;
  onHeight: (_height: number) => void;
}) => {
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const ref = useRef<HTMLDivElement>(null);
  // Dragging tilts the card gently, up to 6°
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-6, 0, 6]);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  // Hover tilts the card in 3D toward the pointer: up to 4° side to side, 3° top to bottom
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const tiltX = useSpring(useTransform(pointerY, [0, 1], [3, -3]), { stiffness: 150, damping: 20 });
  const tiltY = useSpring(useTransform(pointerX, [0, 1], [-4, 4]), { stiffness: 150, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${spotX}px ${spotY}px, color-mix(in oklab, var(--accent) 10%, transparent), transparent 70%)`;
  const words = `"${testimonial.quote}"`.split(" ");

  // The deck animates its height to fit whichever card is on top
  useEffect(() => {
    const el = ref.current;
    if (!el || !isPresent) return;
    const ro = new ResizeObserver(() => onHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [isPresent, onHeight]);

  return (
    <motion.div
      ref={ref}
      custom={direction}
      variants={{
        // New cards rise from the peek position behind; leaving cards fly off the way they were swiped
        enter: reduceMotion ? { opacity: 0 } : { opacity: 0.45, x: 64, y: 18, scale: 0.92 },
        center: { opacity: 1, x: 0, y: 0, scale: 1, transition: { ...deckEase, delayChildren: 0.25, staggerChildren: 0.04 } },
        exit: (dir: number) => reduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -240, scale: 0.96, transition: deckExit },
      }}
      initial="enter"
      animate="center"
      exit="exit"
      style={reduceMotion ? { x, rotate } : { x, rotate, rotateX: tiltX, rotateY: tiltY, transformPerspective: 1000 }}
      drag={reduceMotion || !isPresent ? false : "x"}
      dragSnapToOrigin
      dragElastic={0.6}
      onDragEnd={(_, info) => {
        if (info.offset.x < -120 || info.velocity.x < -500) onSwipe(1);
        else if (info.offset.x > 120 || info.velocity.x > 500) onSwipe(-1);
      }}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        spotX.set(e.clientX - rect.left);
        spotY.set(e.clientY - rect.top);
        pointerX.set((e.clientX - rect.left) / rect.width);
        pointerY.set((e.clientY - rect.top) / rect.height);
      }}
      onPointerLeave={() => {
        pointerX.set(0.5);
        pointerY.set(0.5);
      }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className={`absolute inset-x-0 top-0 mx-auto w-full max-w-[720px] min-h-[320px] flex flex-col justify-center p-8 md:p-12 rounded-[2rem] overflow-hidden bg-zinc-50 dark:bg-zinc-900 border transition-[border-color,box-shadow] duration-500 ${isPresent ? "z-10" : "z-20 pointer-events-none"} ${reduceMotion ? "" : "cursor-grab active:cursor-grabbing"} ${hovered ? "border-accent/30 shadow-[0_40px_80px_-32px_color-mix(in_oklab,var(--accent)_30%,transparent)]" : "border-black/10 dark:border-white/10 shadow-[0_40px_80px_-32px_rgb(0_0_0/0.25)] dark:shadow-[0_40px_80px_-32px_rgb(0_0_0/0.8)]"}`}
    >
      {!reduceMotion && (
        <motion.div
          aria-hidden
          style={{ background: spotlight }}
          className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${hovered ? "opacity-100" : "opacity-0"}`}
        />
      )}
      <div className="relative flex flex-col items-center">
        <div className="w-10 h-10 mb-6 rounded-full flex items-center justify-center bg-accent/10 text-accent">
          <Quote className="w-4 h-4" />
        </div>
        <p className="text-lg md:text-xl font-sans text-black dark:text-white leading-snug mb-8 italic">
          <span className="sr-only">{`"${testimonial.quote}"`}</span>
          {/* Words sharpen in from a blur, one after another */}
          <span aria-hidden>
            {words.map((word, i) => (
              <Fragment key={i}>
                <motion.span
                  variants={reduceMotion ? undefined : { enter: { opacity: 0, filter: "blur(4px)" }, center: { opacity: 1, filter: "blur(0px)", transition: { duration: 0.6, ease: "easeOut" } } }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
                {i < words.length - 1 && " "}
              </Fragment>
            ))}
          </span>
        </p>

        <div className="flex items-center justify-center gap-4">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-black/5 dark:border-white/10 shrink-0">
            <img
              src={testimonial.avatar}
              alt={testimonial.author}
              draggable={false}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="text-left">
            <h4 className="text-base font-heading font-light text-black dark:text-white leading-tight">{testimonial.author}</h4>
            <p className="text-[8px] font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest leading-tight">{testimonial.role}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Testimonials = () => {
  const [[current, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [deckHeight, setDeckHeight] = useState(320);
  const paused = hovered || focused;
  const count = TESTIMONIALS.length;
  const next = TESTIMONIALS[(current + 1) % count];

  // Autoplay progress (0–1), shown as the ring around the active author's avatar
  const progress = useMotionValue(0);
  const ringDegrees = useTransform(progress, [0, 1], [0, 360]);
  const ringFill = useMotionTemplate`conic-gradient(var(--accent) ${ringDegrees}deg, transparent 0deg)`;

  const goTo = (index: number, dir: number) => {
    progress.set(0);
    setSlide([(index + count) % count, dir]);
  };
  const go = (dir: number) => goTo(current + dir, dir);

  // Hovering or keyboard focus pauses autoplay; the ring holds where it is and resumes from there
  useEffect(() => {
    if (paused) return;
    const controls = animate(progress, 1, {
      duration: (1 - progress.get()) * TESTIMONIAL_SECONDS,
      ease: "linear",
      onComplete: () => go(1),
    });
    return () => controls.stop();
  }, [current, paused]);

  return (
    <section className="py-32 bg-white dark:bg-black overflow-hidden border-t border-black/5 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="relative">
          <div className="relative z-10 max-w-4xl mx-auto text-center">
            <div className="mb-16">
              <h2 className="text-4xl md:text-6xl font-heading font-light text-black dark:text-white mb-12 tracking-tight">Voices of <span className="italic">Impact</span></h2>
            </div>

            <motion.div
              role="group"
              aria-roledescription="carousel"
              aria-label="Testimonials"
              aria-live={paused ? "polite" : "off"}
              tabIndex={0}
              initial={false}
              animate={{ height: deckHeight }}
              transition={deckEase}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft") go(-1);
                if (e.key === "ArrowRight") go(1);
              }}
              onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
              onBlur={() => setFocused(false)}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              className="relative rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-8 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black"
            >
              {/* The next quote waits behind the active card, so it's clear there's more */}
              <AnimatePresence initial={false}>
                <motion.div
                  key={`peek-${current}`}
                  aria-hidden
                  initial={{ opacity: 0 }}
                  // Fades back on hover so it doesn't slice through the active card's glow
                  animate={{ opacity: hovered ? 0.12 : 0.45 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="absolute inset-x-0 top-0 mx-auto w-full max-w-[720px] h-full flex flex-col justify-center items-center p-8 md:p-12 rounded-[2rem] bg-zinc-50 dark:bg-zinc-900 border border-black/10 dark:border-white/10 translate-x-16 translate-y-[18px] rotate-3 scale-[0.92] pointer-events-none"
                >
                  <p className="text-lg md:text-xl font-sans italic leading-snug text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-8">"{next.quote}"</p>
                  <div className="flex items-center gap-3">
                    <img src={next.avatar} alt="" className="w-8 h-8 rounded-full object-cover grayscale" referrerPolicy="no-referrer" />
                    <span className="text-sm font-heading text-zinc-500 dark:text-zinc-400">{next.author}</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence initial={false} custom={direction}>
                <TestimonialCard
                  key={current}
                  testimonial={TESTIMONIALS[current]}
                  direction={direction}
                  hovered={hovered}
                  onSwipe={go}
                  onHeight={setDeckHeight}
                />
              </AnimatePresence>
            </motion.div>

            <div className="mt-12 flex justify-center">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => go(-1)}
                  className="group w-10 h-10 rounded-full flex items-center justify-center border border-accent text-accent hover:bg-accent-fill hover:border-accent-fill hover:text-accent-contrast transition-all active:scale-95 shadow-lg shadow-accent/10"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-4 h-4 transition-colors" />
                </button>

                {/* Author tabs: the ring fills over each quote's 8 seconds */}
                <div className="flex items-center gap-1 p-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                  {TESTIMONIALS.map((t, i) => {
                    const active = i === current;
                    return (
                      <button
                        key={t.author}
                        onClick={() => !active && goTo(i, i > current ? 1 : -1)}
                        aria-label={`Show ${t.author}'s testimonial`}
                        aria-current={active}
                        className={`flex items-center gap-2 pl-1 pr-4 py-1 rounded-full transition-colors duration-300 ${active ? "bg-black/5 dark:bg-white/10" : "hover:bg-black/5 dark:hover:bg-white/5"}`}
                      >
                        <span className={`relative w-8 h-8 rounded-full p-[2px] ${active ? "bg-black/10 dark:bg-white/10" : ""}`}>
                          {active && <motion.span className="absolute inset-0 rounded-full" style={{ background: ringFill }} />}
                          <img
                            src={t.avatar}
                            alt=""
                            className={`relative w-full h-full rounded-full object-cover border-2 border-white dark:border-zinc-900 transition-[filter,opacity] duration-300 ${active ? "" : "grayscale opacity-60"}`}
                            referrerPolicy="no-referrer"
                          />
                        </span>
                        <span className={`text-xs font-medium transition-colors duration-300 ${active ? "text-black dark:text-white" : "text-zinc-500 dark:text-zinc-400"}`}>{t.author.split(" ")[0]}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => go(1)}
                  className="group w-10 h-10 rounded-full flex items-center justify-center border border-accent text-accent hover:bg-accent-fill hover:border-accent-fill hover:text-accent-contrast transition-all active:scale-95 shadow-lg shadow-accent/10"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-4 h-4 transition-colors" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const AustralianFlag = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 120 60" role="img" aria-label="Australian flag" className={className}>
    <rect width="120" height="60" fill="#012169" />
    <svg width="60" height="30" viewBox="0 0 60 30">
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
    <g fill="#fff">
      {/* Commonwealth Star, then the Southern Cross */}
      <polygon points="30.00,32.14 32.48,39.85 40.05,36.98 35.57,43.73 42.54,47.86 34.47,48.56 35.58,56.59 30.00,50.72 24.42,56.59 25.53,48.56 17.46,47.86 24.43,43.73 19.95,36.98 27.52,39.85" />
      <polygon points="90.00,45.24 91.45,49.74 95.86,48.06 93.25,52.00 97.31,54.41 92.61,54.82 93.25,59.50 90.00,56.07 86.75,59.50 87.39,54.82 82.69,54.41 86.75,52.00 84.14,48.06 88.55,49.74" />
      <polygon points="75.00,24.35 76.45,28.85 80.86,27.17 78.25,31.11 82.31,33.52 77.61,33.93 78.25,38.61 75.00,35.18 71.75,38.61 72.39,33.93 67.69,33.52 71.75,31.11 69.14,27.17 73.55,28.85" />
      <polygon points="90.00,3.75 91.45,8.25 95.86,6.57 93.25,10.51 97.31,12.92 92.61,13.33 93.25,18.01 90.00,14.58 86.75,18.01 87.39,13.33 82.69,12.92 86.75,10.51 84.14,6.57 88.55,8.25" />
      <polygon points="105.18,17.02 106.63,21.52 111.04,19.84 108.43,23.78 112.49,26.19 107.79,26.60 108.43,31.28 105.18,27.85 101.93,31.28 102.57,26.60 97.87,26.19 101.93,23.78 99.32,19.84 103.73,21.52" />
      <polygon points="96.00,33.75 96.88,36.29 99.57,36.34 97.43,37.96 98.20,40.53 96.00,39.00 93.80,40.53 94.57,37.96 92.43,36.34 95.12,36.29" />
    </g>
  </svg>
);

const MELBOURNE = "Australia/Melbourne";

// Melbourne's wall-clock time and its gap from the visitor's own time zone
const readMelbourneTime = (now: Date) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-AU", {
      timeZone: MELBOURNE,
      hourCycle: "h23",
      year: "numeric", month: "numeric", day: "numeric",
      hour: "numeric", minute: "numeric", second: "numeric",
      timeZoneName: "short",
    }).formatToParts(now).map((p) => [p.type, p.value])
  );
  const hours = Number(parts.hour);
  const minutes = Number(parts.minute);
  const seconds = Number(parts.second);
  const melbourneAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), hours, minutes, seconds);
  const offsetMinutes = Math.round((melbourneAsUtc - now.getTime()) / 60000) + now.getTimezoneOffset();
  const gapHours = Math.abs(offsetMinutes) / 60;
  const gap = Number.isInteger(gapHours) ? `${gapHours}h` : `${gapHours.toFixed(1)}h`;

  return {
    hours,
    minutes,
    seconds,
    hourMinute: `${hours % 12 || 12}:${String(minutes).padStart(2, "0")}`,
    second: String(seconds).padStart(2, "0"),
    period: hours < 12 ? "am" : "pm",
    zone: parts.timeZoneName,
    offset: offsetMinutes === 0 ? "Same time as you" : `${gap} ${offsetMinutes > 0 ? "ahead of" : "behind"} you`,
  };
};

const MelbourneTime = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = readMelbourneTime(now);
  const hand = "absolute left-1/2 bottom-1/2 -translate-x-1/2 origin-bottom rounded-full";

  return (
    <div role="group" aria-label="Local time in Melbourne" className="flex items-center gap-4 pl-2 pr-5 py-2 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
      <div aria-hidden className="relative w-11 h-11 shrink-0 rounded-full bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10">
        <span className="absolute left-1/2 top-[3px] -translate-x-1/2 w-[2px] h-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
        <span className="absolute top-1/2 right-[3px] -translate-y-1/2 w-1 h-[2px] rounded-full bg-zinc-300 dark:bg-zinc-600" />
        <span className="absolute left-1/2 bottom-[3px] -translate-x-1/2 w-[2px] h-1 rounded-full bg-zinc-300 dark:bg-zinc-600" />
        <span className="absolute top-1/2 left-[3px] -translate-y-1/2 w-1 h-[2px] rounded-full bg-zinc-300 dark:bg-zinc-600" />
        <span className={`${hand} w-[2px] h-[10px] bg-black dark:bg-white`} style={{ transform: `rotate(${(time.hours % 12) * 30 + time.minutes * 0.5}deg)` }} />
        <span className={`${hand} w-[2px] h-[15px] bg-zinc-500 dark:bg-zinc-400`} style={{ transform: `rotate(${time.minutes * 6 + time.seconds * 0.1}deg)` }} />
        <span className={`${hand} w-px h-4 bg-accent`} style={{ transform: `rotate(${time.seconds * 6}deg)` }} />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[5px] h-[5px] rounded-full bg-accent" />
      </div>

      <div className="flex flex-col gap-0.5 text-left">
        <span className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
          {/* On phones the flag joins the label, since the right-hand column is hidden */}
          <AustralianFlag className="sm:hidden w-[18px] h-[9px] rounded-[1px] ring-1 ring-black/10 dark:ring-white/10" />
          Based in Melbourne, AU
        </span>
        <span className="flex items-baseline gap-2">
          <time dateTime={now.toISOString()} className="text-xl leading-none font-heading font-light text-black dark:text-white tabular-nums">
            {time.hourMinute}<span className="text-zinc-500 dark:text-zinc-400">:</span>{time.second} {time.period}
          </time>
          <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-zinc-600 dark:text-zinc-400">{time.zone}</span>
        </span>
      </div>

      <div className="hidden sm:block w-px h-8 bg-black/10 dark:bg-white/10" />

      <div className="hidden sm:flex flex-col items-start gap-1">
        <AustralianFlag className="w-[26px] h-[13px] rounded-[2px] ring-1 ring-black/10 dark:ring-white/10" />
        <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-zinc-600 dark:text-zinc-400">{time.offset}</span>
      </div>
    </div>
  );
};

const Footer = () => {
  const footerRef = useRef<HTMLElement>(null);

  return (
    <footer ref={footerRef} id="contact" className="py-20 bg-white dark:bg-black relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-[70%] h-[70%] bg-[radial-gradient(closest-side,rgba(79,70,229,0.08),transparent)] -z-10" />
      {/* Same pointer effect as the hero, resting by the "Let's build the future" heading on touch screens; the top edge is feathered so the glow never shows a hard line where the footer starts */}
      <CursorEffect containerRef={footerRef} rest={{ x: 0.7, y: 0.2 }} className="[mask-image:linear-gradient(to_bottom,transparent,black_25%)]" />
      
      <div className="relative z-20 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="text-center mb-32">
            <motion.h2 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="text-5xl md:text-7xl lg:text-8xl font-heading font-light tracking-tight text-black dark:text-white mb-12 leading-[0.9] text-balance"
            >
              Let's build <br />
              <span className="text-accent italic">the future.</span>
            </motion.h2>
            <LiquidMetalButton href="mailto:nikhannay@gmail.com" className="text-xl font-normal">
              Email me
              <ArrowRight className="w-7 h-7" />
            </LiquidMetalButton>
          </div>

          {/* Three columns keep the Melbourne clock centred whatever the side widths */}
          <div className="pt-20 border-t border-black/5 dark:border-white/5 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] justify-items-center items-center gap-10">
            <div className="flex items-center md:justify-self-start">
              <a href="#" className="flex items-center group cursor-pointer">
                <span className="text-2xl font-sans font-bold tracking-tighter text-black dark:text-white transition-colors duration-300">
                  NikHannay<span className="text-accent">.</span>
                </span>
              </a>
            </div>
            
            <MelbourneTime />

            <div className="flex flex-col items-center md:items-end md:justify-self-end gap-3">
              <a href="https://www.linkedin.com/in/nik-hannay-design/" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-black dark:hover:text-white transition-colors flex items-center gap-2 text-sm font-medium">
                <Linkedin className="w-4 h-4" /> LinkedIn
              </a>
              <p className="text-[10px] font-mono text-zinc-400 dark:text-zinc-700 uppercase tracking-[0.3em]">
                © 2026 Nik Hannay Ltd
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

// The case study modal scrolls inside its own panel, so scroll-linked visuals measure against it
const ModalScrollContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

const CountUp = ({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduceMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(0, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: setCurrent });
    return () => controls.stop();
  }, [inView, reduceMotion, to]);

  const shown = reduceMotion ? to : current;
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}{Math.round(shown).toLocaleString("en-GB")}{suffix}
    </span>
  );
};

const OutcomesBand = ({ outcomes, image, watermark }: { outcomes: ProjectOutcome[]; image?: string; watermark?: string }) => {
  const counted = outcomes.filter((o) => o.count !== undefined);
  const statements = outcomes.filter((o) => o.count === undefined);

  return (
    <section className="relative overflow-hidden rounded-3xl p-8 md:p-12 mb-20 bg-zinc-50 dark:bg-zinc-900 border border-black/5 dark:border-white/10">
      {image && (
        <img src={image} alt="" aria-hidden loading="lazy" className="hidden dark:block absolute inset-y-0 right-0 w-1/2 h-full object-cover opacity-30 [mask-image:linear-gradient(to_left,black,transparent)] pointer-events-none" />
      )}
      <div aria-hidden className="absolute -top-1/2 -right-1/4 w-[70%] h-[140%] bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_14%,transparent),transparent)] pointer-events-none" />
      {watermark && (
        <motion.p
          aria-hidden
          initial={{ x: "8%" }}
          whileInView={{ x: "0%" }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute -bottom-[0.22em] left-6 text-[9rem] md:text-[13rem] leading-none font-heading font-light tracking-tight text-transparent [-webkit-text-stroke:1px_rgb(0_0_0/0.07)] dark:[-webkit-text-stroke:1px_rgb(255_255_255/0.1)] whitespace-nowrap pointer-events-none select-none"
        >
          {watermark}
        </motion.p>
      )}
      <div className="relative">
        <p className="text-[11px] font-mono text-accent uppercase tracking-[0.3em] mb-10">Outcomes</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {counted.map((o, i) => (
            <motion.div
              key={o.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-5xl md:text-6xl font-heading font-light tracking-tight text-black dark:text-white mb-3">
                <CountUp to={o.count!} prefix={o.prefix} suffix={o.suffix} />
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-snug">{o.label}</p>
              {o.objective && (
                <p className="mt-3 text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">↳ {o.objective}</p>
              )}
            </motion.div>
          ))}
        </div>
        {statements.length > 0 && (
          <div className="mt-12 pt-10 pb-16 md:pb-24 border-t border-black/5 dark:border-white/10 grid md:grid-cols-2 gap-8">
            {statements.map((o, i) => (
              <motion.div
                key={o.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-3xl md:text-4xl font-heading font-light italic text-accent mb-3">{o.value}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-snug">{o.label}</p>
                {o.objective && (
                  <p className="mt-3 text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">↳ {o.objective}</p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const VisualMedia = ({ visual, alt, className = "w-full h-auto block" }: { visual: ProjectVisual; alt: string; className?: string }) =>
  visual.type === 'video' ? (
    <div className="aspect-video w-full bg-black">
      {visual.url.includes('vimeo.com') || visual.url.includes('youtube.com') ? (
        <iframe
          src={visual.url}
          className="w-full h-full"
          frameBorder="0"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          title={visual.caption}
          loading="lazy"
        />
      ) : (
        <LazyVideo src={visual.url} poster={visual.poster} />
      )}
    </div>
  ) : (
    <img src={visual.url} alt={alt} className={className} referrerPolicy="no-referrer" loading="lazy" draggable={false} />
  );

const frameClass = "rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-black/5 dark:border-white/10";

// Pointer-driven 3D tilt shared by the tilt and float treatments
const usePointerTilt = (maxDegrees: number) => {
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [maxDegrees, -maxDegrees]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-maxDegrees, maxDegrees]), { stiffness: 150, damping: 20 });
  const glare = useMotionTemplate`radial-gradient(600px circle at ${useTransform(pointerX, (v) => v * 100)}% ${useTransform(pointerY, (v) => v * 100)}%, rgb(255 255 255 / 0.18), transparent 60%)`;
  const handlers = {
    onPointerMove: (e: ReactMouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      pointerX.set((e.clientX - rect.left) / rect.width);
      pointerY.set((e.clientY - rect.top) / rect.height);
    },
    onPointerLeave: () => {
      pointerX.set(0.5);
      pointerY.set(0.5);
    },
  };
  return { rotateX, rotateY, glare, handlers };
};

const DriftVisual = ({ visual, alt }: { visual: ProjectVisual; alt: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const container = useContext(ModalScrollContext);
  const { scrollYProgress } = useScroll({ target: ref, container: container ?? undefined, offset: ["start end", "end start"] });
  // The oversized image glides through its frame as the reader scrolls
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <div ref={ref} className={`${frameClass} aspect-[16/9]`}>
      <motion.div style={{ y, scale: 1.15 }} className="w-full h-full">
        <VisualMedia visual={visual} alt={alt} className="w-full h-full object-cover" />
      </motion.div>
    </div>
  );
};

const RevealVisual = ({ visual, alt }: { visual: ProjectVisual; alt: string }) => (
  // Wipes in left to right, like the diagram is being drawn
  <motion.div
    initial={{ clipPath: "inset(0 100% 0 0 round 16px)" }}
    whileInView={{ clipPath: "inset(0 0% 0 0 round 16px)" }}
    viewport={{ once: true, margin: "-15% 0px" }}
    transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
    className={frameClass}
  >
    <VisualMedia visual={visual} alt={alt} />
  </motion.div>
);

const TiltVisual = ({ visual, alt, canTilt }: { visual: ProjectVisual; alt: string; canTilt: boolean }) => {
  const { rotateX, rotateY, glare, handlers } = usePointerTilt(5);
  return (
    <motion.div
      {...(canTilt ? handlers : {})}
      style={canTilt ? { rotateX, rotateY, transformPerspective: 1200 } : undefined}
      whileHover={canTilt ? { scale: 1.015 } : undefined}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={`${frameClass} relative shadow-xl shadow-black/10 dark:shadow-black/40`}
    >
      <VisualMedia visual={visual} alt={alt} />
      {canTilt && <motion.div aria-hidden style={{ background: glare }} className="absolute inset-0 pointer-events-none" />}
    </motion.div>
  );
};

const FloatVisual = ({ visual, alt, canTilt }: { visual: ProjectVisual; alt: string; canTilt: boolean }) => {
  const { rotateX, rotateY, handlers } = usePointerTilt(6);
  // A transparent product shot: no frame, a soft accent glow, and a slow hover in mid-air
  return (
    <div {...(canTilt ? handlers : {})} className="relative py-6">
      <div aria-hidden className="absolute inset-x-[10%] inset-y-[15%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)] blur-2xl" />
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        style={canTilt ? { rotateX, rotateY, transformPerspective: 1400 } : undefined}
        className="relative"
      >
        <VisualMedia visual={visual} alt={alt} className="w-full h-auto block drop-shadow-2xl" />
      </motion.div>
    </div>
  );
};

const CaseStudyVisual = ({ visual, alt }: { visual: ProjectVisual; alt: string }) => {
  const reduceMotion = useReducedMotion();
  const canTilt = typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const effect = visual.type === 'image' && !reduceMotion ? visual.effect : undefined;

  return (
    <figure className="space-y-6">
      {effect === 'drift' ? <DriftVisual visual={visual} alt={alt} />
        : effect === 'reveal' ? <RevealVisual visual={visual} alt={alt} />
        : effect === 'tilt' ? <TiltVisual visual={visual} alt={alt} canTilt={canTilt} />
        : effect === 'float' ? <FloatVisual visual={visual} alt={alt} canTilt={canTilt} />
        : (
          <div className={`${frameClass} shadow-inner`}>
            <VisualMedia visual={visual} alt={alt} />
          </div>
        )}
      {visual.caption && (
        <figcaption className="text-sm text-zinc-500 italic text-center font-heading font-light tracking-wide">{visual.caption}</figcaption>
      )}
    </figure>
  );
};

// Two overlapping visuals that fan apart as they scroll in, lifting on hover
const VisualStack = ({ visuals, alt }: { visuals: ProjectVisual[]; alt: string }) => {
  const reduceMotion = useReducedMotion();
  const [back, front] = visuals;
  const card = `${frameClass} shadow-2xl shadow-black/15 dark:shadow-black/50 w-[80%]`;
  return (
    <figure className="space-y-6 py-4">
      <div className="relative">
        <motion.div
          initial={reduceMotion ? false : { rotate: 0, x: "12%", opacity: 0 }}
          whileInView={{ rotate: -3, x: "0%", opacity: 1 }}
          whileHover={reduceMotion ? undefined : { rotate: -1, y: -8, zIndex: 20 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          className={`${card} relative z-0`}
        >
          <VisualMedia visual={back} alt={back.caption || alt} />
        </motion.div>
        <motion.div
          initial={reduceMotion ? false : { rotate: 0, x: "-12%", opacity: 0 }}
          whileInView={{ rotate: 2, x: "0%", opacity: 1 }}
          whileHover={reduceMotion ? undefined : { rotate: 0, y: -8 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ type: "spring", stiffness: 120, damping: 20, delay: 0.1 }}
          className={`${card} relative z-10 ml-auto -mt-[30%]`}
        >
          <VisualMedia visual={front} alt={front.caption || alt} />
        </motion.div>
      </div>
      <figcaption className="text-sm text-zinc-500 italic text-center font-heading font-light tracking-wide">
        {visuals.map((v) => v.caption).filter(Boolean).join(" · ")}
      </figcaption>
    </figure>
  );
};

// Drag (or use arrow keys) to wipe between two aligned images, e.g. a wireframe and the final design
const CompareSlider = ({ before, after }: { before: ProjectVisual; after: ProjectVisual }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const position = useMotionValue(50);
  const clip = useMotionTemplate`inset(0 ${useTransform(position, (p) => 100 - p)}% 0 0)`;
  const handleLeft = useMotionTemplate`${position}%`;
  const [value, setValue] = useState(50);
  const dragging = useRef(false);

  useEffect(() => position.on("change", (v) => setValue(Math.round(v))), [position]);

  // A gentle sweep on first view shows the handle can move
  useEffect(() => {
    if (!inView || reduceMotion) return;
    const controls = animate(position, [50, 22, 78, 50], { duration: 2.4, ease: "easeInOut", delay: 0.3 });
    return () => controls.stop();
  }, [inView, reduceMotion, position]);

  const moveTo = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    position.stop();
    position.set(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  };

  return (
    <figure className="space-y-6 py-4">
      <div
        ref={ref}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveTo(e.clientX); }}
        onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
        onPointerUp={() => { dragging.current = false; }}
        className={`${frameClass} relative select-none touch-pan-y cursor-ew-resize shadow-xl shadow-black/10 dark:shadow-black/40`}
      >
        <VisualMedia visual={after} alt={after.caption || "After"} />
        <motion.div style={{ clipPath: clip }} className="absolute inset-0">
          <VisualMedia visual={before} alt={before.caption || "Before"} className="w-full h-full object-cover" />
        </motion.div>
        <span className="absolute bottom-4 left-4 px-3 py-1.5 rounded-full bg-black/70 text-white text-[10px] font-mono uppercase tracking-[0.2em] backdrop-blur-md">{before.caption}</span>
        <span className="absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-accent text-accent-contrast text-[10px] font-mono uppercase tracking-[0.2em]">{after.caption}</span>
        <motion.div style={{ left: handleLeft }} className="absolute inset-y-0 -translate-x-1/2 flex items-center pointer-events-none">
          <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgb(0_0_0/0.35)]" />
          <div
            role="slider"
            tabIndex={0}
            aria-label="Compare wireframe and final design"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") position.set(Math.max(0, position.get() - 5));
              if (e.key === "ArrowRight") position.set(Math.min(100, position.get() + 5));
            }}
            className="relative pointer-events-auto w-11 h-11 rounded-full bg-white text-black shadow-xl flex items-center justify-center gap-0.5 outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft className="w-4 h-4" />
            <ChevronRight className="w-4 h-4" />
          </div>
        </motion.div>
      </div>
      <figcaption className="text-sm text-zinc-500 italic text-center font-heading font-light tracking-wide">
        Drag to compare the wireframe with the final design
      </figcaption>
    </figure>
  );
};

const StatRow = ({ stats }: { stats: NonNullable<ProjectDetail["stats"]> }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-2">
    {stats.map((stat) => (
      <div key={stat.label} className="border-l border-accent/40 pl-4">
        <p className="text-4xl font-heading font-light text-black dark:text-white mb-1">
          <CountUp to={stat.count} suffix={stat.suffix} />
        </p>
        <p className="text-[10px] font-mono uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400 leading-snug">{stat.label}</p>
      </div>
    ))}
  </div>
);

const ObjectiveCards = ({ objectives }: { objectives: NonNullable<ProjectDetail["objectives"]> }) => (
  <div className="grid sm:grid-cols-2 gap-6 py-4">
    {objectives.map((objective, i) => (
      <motion.div
        key={objective.title}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.7, delay: (i % 2) * 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="group"
      >
        <div className={`${frameClass} aspect-[4/3] mb-4`}>
          <img
            src={objective.image}
            alt={objective.title}
            loading="lazy"
            className="w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
          />
        </div>
        <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-accent mb-1">#{i + 1}</p>
        <p className="text-xl font-heading font-light text-black dark:text-white mb-3">{objective.title}</p>
        <div className="flex flex-wrap gap-2">
          {objective.measures.map((measure) => (
            <span key={measure} className="px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-[10px] font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">{measure}</span>
          ))}
        </div>
      </motion.div>
    ))}
  </div>
);

// Light logo artwork on transparent: shown as-is in dark mode, inverted in light mode
const LogoMarquee = ({ logos }: { logos: NonNullable<ProjectDetail["logos"]> }) => (
  <div className="py-4">
    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-6">{logos.label}</p>
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-label={logos.label} role="img">
      <div className="logo-marquee flex w-max">
        {[0, 1].map((copy) => (
          <img key={copy} src={logos.url} alt="" aria-hidden className="h-16 md:h-20 w-auto max-w-none pr-16 opacity-70 invert dark:invert-0" />
        ))}
      </div>
    </div>
  </div>
);

const VisualRow = ({ visuals, alt, columns }: { visuals: ProjectVisual[]; alt: string; columns: 2 | 3 }) => (
  <div className={`grid gap-4 py-4 ${columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
    {visuals.map((visual, i) => (
      <motion.figure
        key={visual.url}
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3 group"
      >
        <div className={`${frameClass} ${columns === 3 ? "aspect-[4/5]" : "aspect-[2/1]"}`}>
          <VisualMedia visual={visual} alt={visual.caption || alt} className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
        </div>
        {visual.caption && (
          <figcaption className={columns === 2 ? "text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400" : "text-sm text-zinc-500 italic font-heading font-light"}>{visual.caption}</figcaption>
        )}
      </motion.figure>
    ))}
  </div>
);

const ProjectModal = ({ project, onClose }: { project: Project | null, onClose: () => void }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  if (!project) return null;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-black/90 md:backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: 100, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 100, opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        ref={scrollRef}
        className="bg-white dark:bg-zinc-950 w-full max-w-6xl max-h-full overflow-y-auto rounded-3xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <ModalScrollContext.Provider value={scrollRef}>
        <div className="relative">
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 z-20 px-4 py-2 rounded-full bg-white dark:bg-zinc-900 shadow-xl border border-black/10 dark:border-white/10 flex items-center gap-2 hover:scale-105 transition-all group"
          >
            <span className="text-[10px] font-mono font-medium tracking-widest uppercase text-zinc-500 dark:text-zinc-400">Close</span>
            <XClose className="w-4 h-4 text-black dark:text-white group-hover:rotate-90 transition-transform duration-300" />
          </button>
          
          <div className="aspect-[21/9] w-full overflow-hidden">
            <motion.img 
              src={project.heroImage ?? project.image} 
              alt={project.title} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              {...(project.heroEffect === 'drift' && !reduceMotion ? {
                animate: { scale: [1.08, 1.18], x: ["0%", "-3%"], y: ["0%", "-2%"] },
                transition: { duration: 18, repeat: Infinity, repeatType: "mirror" as const, ease: "easeInOut" },
              } : {})}
            />
          </div>
          
          <div className="p-8 md:p-16">
            <div className="flex flex-col md:flex-row justify-between gap-12">
              <div className="flex-1">
                <p className="text-[11px] font-mono text-zinc-500 uppercase tracking-[0.3em] mb-4">{project.category}</p>
                <h2 className="text-4xl md:text-6xl font-heading font-light text-black dark:text-white mb-8 tracking-tight">{project.title}</h2>
                <div className="text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed font-light mb-12 whitespace-pre-line">
                  {project.description}
                </div>
              </div>
              <div className="w-full md:w-64 space-y-8">
                {/* Only shown when there's somewhere to go: an attribution or an external case study */}
                {(project.attribution || project.externalLink) && (
                <div>
                  {project.attribution ? (
                    <div className="space-y-4">
                      <p className="text-xs text-zinc-500 italic leading-relaxed">
                        {project.attribution.text}
                      </p>
                      <a 
                        href={project.attribution.link} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between group text-accent hover:text-accent-hover transition-colors font-medium text-sm"
                      >
                        {project.attribution.linkText}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    </div>
                  ) : (
                    <a 
                      href={project.externalLink} 
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between group text-black dark:text-white font-medium"
                    >
                      View Full Case Study
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  )}
                </div>
                )}
              </div>
            </div>

            {/* Results lead, full width, before the process story */}
            {project.outcomes && <OutcomesBand outcomes={project.outcomes} image={project.outcomesImage} watermark={project.outcomesWatermark} />}

            <div className="md:pr-[19rem]">
              <div>
                
                {project.pullQuote && (
                  <div className="mb-20 p-8 md:p-12 bg-black/[0.02] dark:bg-white/[0.02] rounded-3xl border-l-4 border-accent relative italic">
                    <Quote className="absolute top-6 left-6 w-8 h-8 opacity-5" />
                    <p className="text-xl md:text-2xl font-heading font-light text-black dark:text-white leading-snug">
                      "{project.pullQuote}"
                    </p>
                  </div>
                )}
                
                <div className="flex flex-col gap-12 mb-20">
                  {project.details.map((detail, i) => (
                    <div key={i} className="space-y-8">
                      <div>
                        <h4 className="text-xs font-mono text-zinc-400 uppercase tracking-widest mb-4">{detail.title}</h4>
                        <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed text-lg">{detail.content}</p>
                      </div>

                      {/* Woven Visuals */}
                      {detail.stats && <StatRow stats={detail.stats} />}
                      {detail.objectives && <ObjectiveCards objectives={detail.objectives} />}
                      {detail.visuals && detail.visuals.length > 0 && (
                        detail.visualLayout === 'stack' && detail.visuals.length === 2 ? (
                          <VisualStack visuals={detail.visuals} alt={project.title} />
                        ) : detail.visualLayout === 'compare' && detail.visuals.length === 2 ? (
                          <CompareSlider before={detail.visuals[0]} after={detail.visuals[1]} />
                        ) : detail.visualLayout === 'grid' || detail.visualLayout === 'pair' ? (
                          <VisualRow visuals={detail.visuals} alt={project.title} columns={detail.visualLayout === 'grid' ? 3 : 2} />
                        ) : (
                          <div className="space-y-12 py-4">
                            {detail.visuals.map((visual, vi) => (
                              <CaseStudyVisual key={vi} visual={visual} alt={visual.caption || project.title} />
                            ))}
                          </div>
                        )
                      )}
                      {detail.logos && <LogoMarquee logos={detail.logos} />}
                    </div>
                  ))}
                </div>

                {/* Visual Case Study Section */}
                {project.visuals && project.visuals.length > 0 && (
                  <div className="space-y-20">
                    <div className="flex items-center gap-4 mb-12">
                      <div className="h-px flex-1 bg-black/5 dark:bg-white/10" />
                      <h3 className="text-xs font-mono text-zinc-400 uppercase tracking-[0.3em]">Visual Case Study</h3>
                      <div className="h-px flex-1 bg-black/5 dark:bg-white/10" />
                    </div>

                    {project.visuals.map((visual, i) => (
                      <div key={i} className="space-y-6">
                        <div className="rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-black/5 dark:border-white/10 shadow-inner">
                          {visual.type === 'video' ? (
                            <div className="aspect-video w-full bg-black">
                              {visual.url.includes('vimeo.com') || visual.url.includes('youtube.com') ? (
                                <iframe 
                                  src={visual.url} 
                                  className="w-full h-full" 
                                  frameBorder="0" 
                                  allow="autoplay; fullscreen; picture-in-picture" 
                                  allowFullScreen
                                  title={visual.caption}
                                  loading="lazy"
                                />
                              ) : (
                                <LazyVideo src={visual.url} poster={visual.poster} />
                              )}
                            </div>
                          ) : (
                            <img 
                              src={visual.url} 
                              alt={visual.caption || project.title} 
                              className="w-full h-auto block"
                              referrerPolicy="no-referrer"
                              loading="lazy"
                            />
                          )}
                        </div>
                        {visual.caption && (
                          <p className="text-sm text-zinc-500 italic text-center font-heading font-light tracking-wide">{visual.caption}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
            </div>
          </div>
        </div>
        </ModalScrollContext.Provider>
      </motion.div>
    </motion.div>
  );
};

export default function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved;
    }
    return 'dark';
  });

  const [accent, setAccent] = useState<Accent>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('accent');
      if (isAccent(saved)) return saved;
    }
    return 'four';
  });
  const [accentColors, setAccentColors] = useState<AccentColors>(DEFAULT_ACCENT_COLORS);

  const [selectedProject, setSelectedProject] = useState<Project | null>(() =>
    typeof window !== 'undefined' ? projectFromPath(window.location.pathname) : null
  );

  const openProject = (project: Project) => {
    window.history.pushState({ caseStudy: project.slug }, '', `/work/${project.slug}`);
    setSelectedProject(project);
  };

  const closeProject = () => {
    // Opened from the grid: step back so the browser's back button stays in sync.
    // Opened from a shared link: there's nothing to go back to, so return to the work section.
    if (window.history.state?.caseStudy) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', '/#work');
      setSelectedProject(null);
      requestAnimationFrame(() => document.getElementById('work')?.scrollIntoView());
    }
  };

  // Back and forward buttons open and close case studies
  useEffect(() => {
    const sync = () => setSelectedProject(projectFromPath(window.location.pathname));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  // A link to a case study that doesn't exist falls back to the home page
  useEffect(() => {
    if (/^\/work\//.test(window.location.pathname) && !projectFromPath(window.location.pathname)) {
      window.history.replaceState(null, '', '/');
    }
  }, []);

  useEffect(() => {
    document.title = selectedProject ? `${selectedProject.title} • Nik Hannay` : SITE_TITLE;
  }, [selectedProject]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.colorScheme = 'light';
    }
  }, [theme]);

  // Runs after the theme effect so the shader colours read the current mode
  useEffect(() => {
    localStorage.setItem('accent', accent);
    document.documentElement.dataset.accent = accent;
    setAccentColors(readAccentColors());
  }, [accent, theme]);

  // Prevent scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = selectedProject ? 'hidden' : '';
  }, [selectedProject]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
    <AccentContext.Provider value={{ accent, setAccent, colors: accentColors }}>
      <div className={`min-h-svh bg-white dark:bg-black text-zinc-600 dark:text-zinc-200 selection:bg-accent selection:text-accent-contrast font-sans antialiased transition-colors duration-500`}>
        {/* Custom Cursor or Grid Overlay could go here */}
        
        <Navbar />
        <main>
          <Hero />
          <FeatureSection />
          <Work onProjectClick={openProject} />
          <Experience />
          <Testimonials />
        </main>
        <Footer />

        <AnimatePresence>
          {selectedProject && (
            <ProjectModal 
              project={selectedProject} 
              onClose={closeProject} 
            />
          )}
        </AnimatePresence>
      </div>
    </AccentContext.Provider>
    </ThemeContext.Provider>
  );
}
