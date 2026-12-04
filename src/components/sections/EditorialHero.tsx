"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowDownRight, ArrowUpRight, MapPin } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { PortraitShaderCanvas } from "@/components/graphics/PortraitShaderCanvas";
import { scrollToSection } from "@/lib/scroll";

const HERO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PORTRAIT_CORNERS = [
  { pos: "-left-2 -top-2 border-l-2 border-t-2", dx: -1, dy: -1 },
  { pos: "-right-2 -top-2 border-r-2 border-t-2", dx: 1, dy: -1 },
  { pos: "-left-2 -bottom-2 border-l-2 border-b-2", dx: -1, dy: 1 },
  { pos: "-right-2 -bottom-2 border-r-2 border-b-2", dx: 1, dy: 1 },
] as const;

const HEART_PULSE_TIMES = [0, 0.14, 0.28, 0.42, 0.64, 1];

const HERO_CONTOURS = [
  {
    d: "M-80 510 C280 430, 560 585, 920 465 C1180 382, 1340 415, 1540 355",
    strokeClass: "stroke-cobalt/25 dark:stroke-[#809BFF]/25",
    strokeWidth: 1.4,
    dy: 18,
    dx: 18,
    duration: 9,
  },
  {
    d: "M-80 468 C310 388, 595 540, 945 418 C1205 330, 1355 362, 1540 302",
    strokeClass: "stroke-ink/[0.11] dark:stroke-white/[0.09]",
    strokeWidth: 1.1,
    dy: -16,
    dx: -20,
    duration: 11.5,
  },
  {
    d: "M-80 556 C260 482, 540 628, 900 512 C1160 432, 1330 462, 1540 404",
    strokeClass: "stroke-vermilion/20 dark:stroke-[#FF8562]/18",
    strokeWidth: 1,
    dy: 14,
    dx: -16,
    duration: 7.8,
  },
] as const;

const HORIZON_FILL_PATH =
  "M-80 510 C280 430, 560 585, 920 465 C1180 382, 1340 415, 1540 355 L1540 760 L-80 760 Z";

const MARQUEE_ITEMS = [
  { label: "GenAI & LLM Agents", dotColor: "#2F4AE0" },
  { label: "RAG & Vector Search", dotColor: "#D44C27" },
  { label: "PyTorch ML Systems", dotColor: "#C97A16" },
  { label: "GCP & Terraform", dotColor: "#167A5B" },
  { label: "Django & Next.js", dotColor: "#2F4AE0" },
  { label: "OWASP Security", dotColor: "#D44C27" },
];

/**
 * Full-bleed continuous capability marquee whose speed and direction respond to scroll velocity.
 */
function VelocityMarquee() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.2], { clamp: false });
  const directionFactor = useRef<number>(1);
  const prefersReduced = useReducedMotion();

  useAnimationFrame((_, delta) => {
    if (prefersReduced) return;

    const clampedDelta = Math.min(delta, 50) / 1000;
    let moveBy = directionFactor.current * -2.0 * clampedDelta;
    const v = velocityFactor.get();
    if (v < -0.05) {
      directionFactor.current = -1;
    } else if (v > 0.05) {
      directionFactor.current = 1;
    }
    moveBy += directionFactor.current * Math.abs(moveBy) * Math.min(3.0, Math.abs(v));

    let next = baseX.get() + moveBy;
    while (next <= -50) next += 50;
    while (next > 0) next -= 50;
    baseX.set(next);
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  return (
    <div className="relative w-full overflow-hidden border-t border-hairline bg-ivory/40 py-2.5 sm:py-3 dark:bg-[#0A0A0C]">
      <motion.div
        style={{ x }}
        className="flex w-max whitespace-nowrap will-change-transform"
      >
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {[0, 1].map((repeat) => (
              <div key={`${half}-${repeat}`} className="flex shrink-0 items-center">
                {MARQUEE_ITEMS.map((item) => (
                  <div key={`${half}-${repeat}-${item.label}`} className="flex items-center">
                    <span className="font-display text-[clamp(1.05rem,1.85vw,1.6rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-ink pr-5">
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: item.dotColor }}
                      className="mr-5 inline-block h-2 w-2 shrink-0 rounded-full"
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function EditorialHero() {
  const heroRef = useRef<HTMLElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const heroInView = useInView(leftColRef, { once: false, amount: "some" });
  const reduceMotion = useReducedMotion();
  const [preloaderDone, setPreloaderDone] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setPreloaderDone(true));
      return () => cancelAnimationFrame(raf);
    }

    const win = window as Window & { __hmPreloaderOpen?: boolean };
    if (!win.__hmPreloaderOpen) {
      const raf = requestAnimationFrame(() => setPreloaderDone(true));
      return () => cancelAnimationFrame(raf);
    }

    const onPreloaderExit = () => setPreloaderDone(true);
    window.addEventListener("hm-preloader-exit", onPreloaderExit);
    const fallbackTimer = setTimeout(() => setPreloaderDone(true), 4600);

    return () => {
      window.removeEventListener("hm-preloader-exit", onPreloaderExit);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const showText = preloaderDone && heroInView;

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const arrowRotate = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  const roleWords = PROFILE.role.split(" ");
  const roleLeadCount = Math.min(2, roleWords.length);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative flex scroll-mt-24 min-h-[calc(100dvh-64px)] sm:min-h-[calc(100dvh-84px)] flex-col justify-between overflow-x-clip bg-stone text-ink"
    >
      {/* Sculpted dual-tone ambient light wash (GPU radial gradients without mobile filter-blur stalls) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:hidden"
        style={{
          backgroundImage:
            "radial-gradient(640px 520px at 88% 12%, rgba(47, 74, 224, 0.14), transparent 70%), radial-gradient(480px 400px at 6% 88%, rgba(212, 76, 39, 0.085), transparent 72%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden dark:block"
        style={{
          backgroundImage:
            "radial-gradient(640px 520px at 88% 12%, rgba(47, 74, 224, 0.21), transparent 70%), radial-gradient(480px 400px at 6% 88%, rgba(212, 76, 39, 0.11), transparent 72%)",
        }}
      />

      {/* GPU-composited contour ribbons & horizon band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.svg
          viewBox="-80 0 1620 760"
          fill="none"
          preserveAspectRatio="none"
          animate={reduceMotion ? undefined : { y: [-12, 12], x: [-12, 12] }}
          transition={{ duration: 9, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
          className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)] will-change-transform"
        >
          <defs>
            <linearGradient id="hero-horizon-fill-light" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#DCE3F2" stopOpacity="0.34" />
            </linearGradient>
            <linearGradient id="hero-horizon-fill-dark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090B12" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#05060A" stopOpacity="0.92" />
            </linearGradient>
          </defs>
          <path d={HORIZON_FILL_PATH} fill="url(#hero-horizon-fill-light)" className="dark:hidden" />
          <path d={HORIZON_FILL_PATH} fill="url(#hero-horizon-fill-dark)" className="hidden dark:block" />
          <path
            d={HERO_CONTOURS[0].d}
            className={HERO_CONTOURS[0].strokeClass}
            strokeWidth={HERO_CONTOURS[0].strokeWidth}
          />
        </motion.svg>

        {HERO_CONTOURS.slice(1).map((contour, idx) => (
          <motion.svg
            key={idx}
            viewBox="-80 0 1620 760"
            fill="none"
            preserveAspectRatio="none"
            animate={
              reduceMotion
                ? undefined
                : { y: [-contour.dy, contour.dy], x: [-contour.dx, contour.dx] }
            }
            transition={{
              duration: contour.duration,
              ease: "easeInOut",
              repeat: Infinity,
              repeatType: "mirror",
            }}
            className="absolute -inset-6 h-[calc(100%+48px)] w-[calc(100%+48px)] will-change-transform"
          >
            <path
              d={contour.d}
              className={contour.strokeClass}
              strokeWidth={contour.strokeWidth}
            />
          </motion.svg>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 py-2.5 sm:px-10 sm:py-4 lg:px-14 lg:py-5">
        <div className="grid w-full grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Identity Column */}
          <div ref={leftColRef} className="lg:col-span-6 flex flex-col justify-between gap-4 sm:gap-8">
            <div className="space-y-3 sm:space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <motion.span
                  initial={{ opacity: 0, y: 18, scale: 0.94 }}
                  animate={
                    showText
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 18, scale: 0.94 }
                  }
                  transition={{ duration: 0.55, delay: 0.04, ease: HERO_EASE }}
                  className="inline-flex items-center gap-2 rounded-full bg-cobalt px-3.5 py-1 text-[11px] sm:px-4 sm:py-1.5 sm:text-xs font-semibold text-chalk shadow-xs"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4EE3B5] animate-pulse" />
                  Founding Software Developer · Cure Culture
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 18, scale: 0.94 }}
                  animate={
                    showText
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: 18, scale: 0.94 }
                  }
                  transition={{ duration: 0.55, delay: 0.11, ease: HERO_EASE }}
                  className="hidden min-[440px]:inline-flex items-center gap-1.5 rounded-full border border-hairline-strong bg-ivory/75 px-3 py-1 text-[11px] sm:py-1.5 font-mono font-medium text-ink-muted dark:bg-[#0B0B0F]/90"
                >
                  <MapPin className="h-3 w-3 text-cobalt dark:text-[#809BFF]" />
                  Columbia, MO
                </motion.span>
              </div>

              <div>
                <div className="overflow-hidden pb-0.5 -mb-0.5">
                  <motion.p
                    initial={{ y: "115%", opacity: 0 }}
                    animate={
                      showText ? { y: "0%", opacity: 1 } : { y: "115%", opacity: 0 }
                    }
                    transition={{ duration: 0.6, delay: 0.14, ease: HERO_EASE }}
                    className="font-display text-base font-semibold tracking-tight text-ink-muted sm:text-xl"
                  >
                    {PROFILE.name}
                  </motion.p>
                </div>
                <h1 className="mt-1 sm:mt-1.5 font-display text-[2.05rem] font-bold leading-[1.06] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[4.35rem]">
                  {roleWords.map((word, idx) => (
                    <span key={`${word}-${idx}`}>
                      <span className="inline-block overflow-hidden align-bottom pb-[0.12em] -mb-[0.12em]">
                        <motion.span
                          initial={{ y: "115%", opacity: 0 }}
                          animate={
                            showText
                              ? { y: "0%", opacity: 1 }
                              : { y: "115%", opacity: 0 }
                          }
                          transition={{
                            duration: 0.65,
                            delay: 0.18 + idx * 0.065,
                            ease: HERO_EASE,
                          }}
                          className={`inline-block ${
                            idx >= roleLeadCount
                              ? "text-cobalt dark:text-[#809BFF]"
                              : ""
                          }`}
                        >
                          {word}
                        </motion.span>
                      </span>
                      {idx < roleWords.length - 1 ? " " : ""}
                    </span>
                  ))}
                </h1>
              </div>

              <div className="relative max-w-[46ch] pl-3.5 sm:pl-4">
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleY: 0 }}
                  animate={showText ? { scaleY: 1 } : { scaleY: 0 }}
                  transition={{ duration: 0.6, delay: 0.34, ease: HERO_EASE }}
                  className="absolute left-0 top-0.5 bottom-0.5 w-[2px] origin-top bg-cobalt/60 dark:bg-[#809BFF]/55"
                />
                <motion.p
                  initial={{ opacity: 0, x: -10, y: 14 }}
                  animate={
                    showText
                      ? { opacity: 1, x: 0, y: 0 }
                      : { opacity: 0, x: -10, y: 14 }
                  }
                  transition={{ duration: 0.65, delay: 0.36, ease: HERO_EASE }}
                  className="text-[15px] leading-snug text-ink-muted sm:text-[1.125rem] sm:leading-relaxed"
                >
                  {PROFILE.studioLine}. Designing GenAI workflows, PyTorch models, and resilient cloud backends directly with founders and research teams.
                </motion.p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 sm:pt-2">
              <motion.button
                type="button"
                onClick={() => scrollToSection("work")}
                initial={{ opacity: 0, y: 16, scale: 0.94 }}
                animate={
                  showText
                    ? { opacity: 1, y: 0, scale: 1 }
                    : { opacity: 0, y: 16, scale: 0.94 }
                }
                whileHover={{ x: 2, transition: { duration: 0.18, delay: 0 } }}
                whileTap={{ scale: 0.97, transition: { duration: 0.1, delay: 0 } }}
                transition={{ duration: 0.55, delay: 0.44, ease: HERO_EASE }}
                className="group inline-flex cursor-pointer items-center gap-2.5 sm:gap-3 rounded-full pr-2 text-[13px] sm:text-sm font-semibold text-ink transition-colors hover:text-vermilion dark:hover:text-[#FF8562]"
              >
                <motion.span
                  style={{ rotate: arrowRotate }}
                  className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-vermilion text-chalk shadow-sm transition-transform group-hover:scale-105"
                >
                  <ArrowDownRight className="h-4 w-4" />
                </motion.span>
                <span>Explore AI &amp; CV projects</span>
              </motion.button>

              <motion.span
                aria-hidden="true"
                initial={{ scaleY: 0, opacity: 0 }}
                animate={showText ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
                transition={{ duration: 0.4, delay: 0.5, ease: HERO_EASE }}
                className="hidden sm:inline-block h-4 w-px origin-center bg-hairline-strong mx-1"
              />

              <motion.a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 14 }}
                animate={showText ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                whileHover={{ y: -2, transition: { duration: 0.18, delay: 0 } }}
                whileTap={{ scale: 0.96, transition: { duration: 0.1, delay: 0 } }}
                transition={{ duration: 0.5, delay: 0.52, ease: HERO_EASE }}
                className="inline-flex items-center gap-1 rounded-full border border-hairline-strong bg-ivory/75 px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-ink transition-colors hover:border-ink hover:bg-ivory dark:bg-[#0B0B0E] dark:hover:border-white/35 dark:hover:bg-[#141418]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
              </motion.a>
              <motion.a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 14 }}
                animate={showText ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                whileHover={{ y: -2, transition: { duration: 0.18, delay: 0 } }}
                whileTap={{ scale: 0.96, transition: { duration: 0.1, delay: 0 } }}
                transition={{ duration: 0.5, delay: 0.58, ease: HERO_EASE }}
                className="inline-flex items-center gap-1 rounded-full border border-hairline-strong bg-ivory/75 px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-ink transition-colors hover:border-ink hover:bg-ivory dark:bg-[#0B0B0E] dark:hover:border-white/35 dark:hover:bg-[#141418]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" />
              </motion.a>
            </div>
          </div>

          {/* Right Centerpiece WebGL GLSL Liquid Shader Portrait */}
          <motion.div
            style={{ y: portraitY }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 lg:pl-6"
          >
            <div className="relative mx-auto w-full max-w-[540px]">
              {/* Heart-pulse Swiss architectural registration corners moving outward and inward */}
              {PORTRAIT_CORNERS.map((corner, idx) => (
                <motion.span
                  key={idx}
                  aria-hidden="true"
                  animate={{
                    x: [0, corner.dx * 7, corner.dx * 1.5, corner.dx * 5, 0, 0],
                    y: [0, corner.dy * 7, corner.dy * 1.5, corner.dy * 5, 0, 0],
                    opacity: [0.68, 1, 0.78, 0.98, 0.68, 0.68],
                  }}
                  transition={{
                    duration: 1.7,
                    times: HEART_PULSE_TIMES,
                    ease: "easeInOut",
                    repeat: Infinity,
                  }}
                  className={`pointer-events-none hidden sm:block absolute h-3 w-3 ${corner.pos} border-cobalt/75 dark:border-[#809BFF]/80`}
                />
              ))}

              <PortraitShaderCanvas />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll-Velocity Driven Engineering Capabilities Marquee */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: "some" }}
        transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10"
      >
        <VelocityMarquee />
      </motion.div>
    </section>
  );
}
