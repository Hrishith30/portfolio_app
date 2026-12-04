"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { PROFILE } from "@/data/portfolio";
import { MagneticButton } from "@/components/motion/Magnetic";
import { scrollToSection } from "@/lib/scroll";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const VIEWPORT = { once: false, amount: "some" } as const;

interface MetricSpec {
  keyframes: [number, number, number, number];
  showPlus?: boolean;
}

const METRICS: MetricSpec[] = [
  { keyframes: [0, 98, 86, 92] },
  { keyframes: [0, 21, 12, 15], showPlus: true },
  { keyframes: [0, -58, -43, -50] },
];

const SEGMENT_TIMES = [0, 0.42, 0.74, 1] as const;
const COUNTER_DURATION_MS = 1250;

function sampleKeyframes(keys: [number, number, number, number], progress: number) {
  for (let i = 0; i < SEGMENT_TIMES.length - 1; i++) {
    const t0 = SEGMENT_TIMES[i];
    const t1 = SEGMENT_TIMES[i + 1];
    if (progress <= t1 || i === SEGMENT_TIMES.length - 2) {
      const localT = Math.min(1, Math.max(0, (progress - t0) / (t1 - t0)));
      const eased = 1 - Math.pow(1 - localT, 2);
      return Math.round(keys[i] + (keys[i + 1] - keys[i]) * eased);
    }
  }
  return keys[3];
}

function formatMetric(value: number, showPlus?: boolean) {
  if (showPlus && value >= 0) return `+${value}%`;
  return `${value}%`;
}

function KineticMetrics() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: false, amount: "some" });
  const [values, setValues] = useState<[number, number, number]>([92, 15, -50]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    if (prefersReduced) {
      rafId = requestAnimationFrame(() => setValues([92, 15, -50]));
      return () => cancelAnimationFrame(rafId);
    }

    if (!inView) {
      rafId = requestAnimationFrame(() => setValues([0, 0, 0]));
      return () => cancelAnimationFrame(rafId);
    }

    let startMs: number | null = null;
    const tick = (now: number) => {
      if (startMs === null) startMs = now;
      const progress = Math.min(1, (now - startMs) / COUNTER_DURATION_MS);
      setValues([
        sampleKeyframes(METRICS[0].keyframes, progress),
        sampleKeyframes(METRICS[1].keyframes, progress),
        sampleKeyframes(METRICS[2].keyframes, progress),
      ]);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [inView]);

  return (
    <div ref={ref} className="font-display text-xl sm:text-2xl font-bold text-[#F5B841] tabular-nums">
      {METRICS.map((spec, idx) => (
        <span key={idx}>
          {idx > 0 ? " · " : ""}
          {formatMetric(values[idx], spec.showPlus)}
        </span>
      ))}
    </div>
  );
}

export function ManifestoSection() {
  const headlineRef = useRef<HTMLParagraphElement>(null);
  const headlineInView = useInView(headlineRef, {
    once: false,
    amount: "some",
  });

  const words = PROFILE.manifestoLead.split(" ");

  return (
    <section className="relative bg-navy py-24 text-chalk sm:py-32 dark:border-y dark:border-dark-hairline">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Word-by-Word Masked Editorial Statement on Deep Ink-Navy */}
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="mb-5 font-mono text-xs text-[#6CA2FF]"
            >
              Forward Deployed Engineering · Columbia, MO
            </motion.p>

            <p
              ref={headlineRef}
              className="font-display text-2xl font-medium leading-[1.2] tracking-[-0.02em] text-chalk sm:text-4xl lg:text-[2.65rem]"
            >
              {words.map((word, idx) => (
                <span key={`${word}-${idx}`}>
                  <span className="inline-block overflow-hidden align-bottom">
                    <motion.span
                      initial={{ y: "110%", opacity: 0 }}
                      animate={
                        headlineInView
                          ? { y: "0%", opacity: 1 }
                          : { y: "110%", opacity: 0 }
                      }
                      transition={{
                        duration: 0.55,
                        delay: 0.02 * idx,
                        ease: EASE_OUT,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                  {idx < words.length - 1 ? " " : ""}
                </span>
              ))}
            </p>
          </div>

          {/* Right Supporting Monograph + Vibrant Magnetic Circle */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10">
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT }}
              className="max-w-[44ch] text-base leading-relaxed text-chalk-muted"
            >
              {PROFILE.manifestoBody}
            </motion.p>

            <div className="relative pt-6">
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.7, ease: EASE_OUT }}
                className="absolute inset-x-0 top-0 h-px origin-left bg-dark-hairline"
              />

              <div className="flex flex-col items-start gap-6 min-[480px]:flex-row min-[480px]:items-center min-[480px]:justify-between">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
                  className="space-y-1 min-w-0"
                >
                  <KineticMetrics />
                  <p className="text-xs text-chalk-muted">
                    DDoS Graph Accuracy · PyTorch Gain · Audit Automation
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.82 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.6, delay: 0.22, ease: EASE_OUT }}
                >
                  <MagneticButton
                    onClick={() => scrollToSection("experience")}
                    size="circle"
                    variant="light"
                    fillColor="#D44C27"
                  >
                    <span>Career Ledger</span>
                  </MagneticButton>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
