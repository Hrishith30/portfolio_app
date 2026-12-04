"use client";

import { ReactNode, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

/**
 * Elastic pointer-following magnetic wrapper powered by Framer Motion springs.
 */
export function Magnetic({
  children,
  strength = 0.34,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.35 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    rawX.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    rawY.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ x, y }}
      className={`inline-flex items-center ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Awwwards-style rounded pill or circular magnetic button with fluid sliding dome hover fill.
 */
export function MagneticButton({
  children,
  onClick,
  href,
  target,
  rel,
  variant = "dark",
  size = "pill",
  fillColor = "#3C54D4",
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
  variant?: "dark" | "light" | "outline";
  size?: "pill" | "circle";
  fillColor?: string;
  className?: string;
  ariaLabel?: string;
}) {
  const [hovered, setHovered] = useState(false);

  const baseStyles =
    variant === "dark"
      ? "bg-charcoal text-chalk border border-charcoal"
      : variant === "light"
        ? "bg-ivory text-ink border border-ivory dark:bg-chalk dark:text-[#13161F] dark:border-chalk"
        : "bg-transparent text-ink border border-hairline-strong";

  const shapeStyles =
    size === "circle"
      ? "h-36 w-36 sm:h-44 sm:w-44 rounded-full text-sm sm:text-base font-medium"
      : "rounded-full px-6 py-3.5 text-sm font-medium";

  const innerContent = (
    <Magnetic strength={size === "circle" ? 0.36 : 0.28}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`relative inline-flex items-center justify-center overflow-hidden cursor-pointer select-none transition-colors duration-300 ${baseStyles} ${shapeStyles} ${className}`}
      >
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{
            y: hovered ? "0%" : "105%",
            scale: hovered ? 1.15 : 0.85,
          }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={{ backgroundColor: fillColor }}
          className="pointer-events-none absolute inset-0 rounded-full"
        />
        <span
          className={`relative z-10 inline-flex items-center gap-2 transition-colors duration-200 ${
            hovered ? "text-chalk" : ""
          }`}
        >
          {children}
        </span>
      </div>
    </Magnetic>
  );

  if (href) {
    return (
      <a href={href} target={target} rel={rel} aria-label={ariaLabel} className="inline-block">
        {innerContent}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className="inline-block">
      {innerContent}
    </button>
  );
}
