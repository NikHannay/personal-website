import { useState, useRef, ReactNode, useEffect } from "react";
import { motion } from "motion/react";
import { cn } from "../lib/utils";
import { useAccent } from "../lib/accent";
import { LiquidMetal } from "@paper-design/shaders-react";

interface LiquidMetalButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export const LiquidMetalButton = ({ 
  children, 
  className, 
  onClick, 
  href,
  type = "button",
  disabled = false
}: LiquidMetalButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const { colors } = useAccent();
  const containerRef = useRef<HTMLButtonElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  // Shaders only run on fine-pointer devices without reduced motion. Everything else gets a static gradient.
  const [useShader, setUseShader] = useState(false);
  const [inView, setInView] = useState(false);
  const [everInView, setEverInView] = useState(false);
  const [everHovered, setEverHovered] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const update = () => setUseShader(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setEverInView(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    const ro = new ResizeObserver(() => measure());
    ro.observe(el);

    // Double-RAF ensures we measure after the loading screen transition completes
    requestAnimationFrame(() => requestAnimationFrame(measure));

    return () => ro.disconnect();
  }, []);

  const buttonContent = (
    <motion.button
      ref={containerRef}
      type={type}
      disabled={disabled}
      onMouseEnter={() => { if (!disabled) { setIsHovered(true); setEverHovered(true); } }}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        "relative rounded-full font-sans transition-all duration-500",
        "bg-white dark:bg-black text-accent overflow-hidden group",
        !disabled ? "hover:scale-[1.05] active:scale-[0.98] hover:text-white" : "opacity-50 cursor-not-allowed",
        className
      )}
      style={{
        // Give it some base padding to ensure the border is visible if the className doesn't provide enough
        padding: "1px", 
      }}
    >
      {/* 1. Default State: Orange Liquid Metal Outline */}
      <div className="absolute inset-0 z-0">
        {!useShader && (
          <div className="absolute inset-0 liquid-fallback" />
        )}
        {useShader && everInView && dimensions.width > 0 && dimensions.height > 0 && (
          <LiquidMetal
            width={dimensions.width}
            height={dimensions.height}
            colorBack={colors.accent} // Accent tinge
            colorTint={colors.tint} // Lighter accent shine
            repetition={4}
            softness={0.2}
            shiftRed={0.5}
            shiftBlue={0.2}
            distortion={0.2}
            contour={0.5}
            angle={45}
            speed={inView ? 1.5 : 0}
            scale={1.5}
            fit="cover"
          />
        )}
      </div>

      {/* 1.1 Aesthetic Overlay for Default State */}
      <div 
        className={cn(
          "absolute inset-0 z-[5] bg-accent/5 pointer-events-none transition-opacity duration-500",
          isHovered ? "opacity-0" : "opacity-100"
        )}
      />

      {/* 2. Inner Mask to create the "Outline" effect in default state */}
      <div 
        className={cn(
          "absolute inset-[1.5px] rounded-full z-10 transition-opacity duration-500",
          "bg-white dark:bg-black",
          isHovered ? "opacity-0" : "opacity-100"
        )}
      />

      {/* 3. Hover State: Premium Silver Liquid Metal Fill */}
      <div 
        className={cn(
          "absolute inset-0 z-20 transition-opacity duration-700 pointer-events-none",
          isHovered ? "opacity-100" : "opacity-0"
        )}
      >
        {useShader && everHovered && dimensions.width > 0 && dimensions.height > 0 && (
          <LiquidMetal
            width={dimensions.width}
            height={dimensions.height}
            colorBack="#aaaaac" // Premium silver
            colorTint="#ffffff"
            repetition={2}
            softness={0.12}
            shiftRed={0.2}
            shiftBlue={0.2}
            distortion={0.08}
            contour={0.3}
            angle={25}
            speed={isHovered ? 1.5 : 0}
            scale={3.0} // Heavily increased to hide any central shape
            fit="cover"
          />
        )}
      </div>

      {/* 4. Button Content */}
      <span className={cn(
        "relative z-30 flex items-center justify-center gap-2 w-full h-full",
        // Only apply default padding if no custom padding is provided in className
        !className?.match(/(^|\s)p[xy]?-\d+/) && "px-8 py-4"
      )}>
        {children}
      </span>
    </motion.button>
  );

  if (href) {
    return (
      <a href={href} className="contents">
        {buttonContent}
      </a>
    );
  }

  return buttonContent;
};
