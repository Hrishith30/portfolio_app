"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { DISCIPLINES, EDUCATION, EXPERIENCES } from "@/data/portfolio";
import { ProjectVisualCanvas, StudyVariant } from "@/components/graphics/ProjectVisualEngine";

type GalleryItem = {
  title: string;
  subtitle: string;
  variant: StudyVariant;
};

const GALLERY_TOP: GalleryItem[] = [
  { title: "Cure Culture", subtitle: "Health GenAI & GCP", variant: "cure" },
  { title: "RAG Vector Space", subtitle: "pgvector & LangChain", variant: "rag" },
  { title: "Mizzou PyTorch", subtitle: "+15% Accuracy / -20% Time", variant: "mizzou" },
  { title: "SGChain Neural Graph", subtitle: "92% DDoS Detection", variant: "sgchain" },
];

const GALLERY_BOTTOM: GalleryItem[] = [
  { title: "OpenCV Face Mesh", subtitle: "68-Point Landmark Match", variant: "attendance" },
  { title: "Remote Raise MERN", subtitle: "1,500+ MAU · -25% Latency", variant: "mern" },
  { title: "Supraja OWASP", subtitle: "-50% Security Audit", variant: "owasp" },
  { title: "Terraform + Docker", subtitle: "GCP / AWS Infrastructure", variant: "terraform" },
];

const ROLE_COLORS = ["#2F4AE0", "#C97A16", "#167A5B", "#D44C27"];
const ROLE_TEXT_VARS = [
  "var(--color-accent-cobalt)",
  "var(--color-accent-ochre)",
  "var(--color-accent-jade)",
  "var(--color-accent-vermilion)",
];

function GalleryTrackRow({
  items,
  scrollYProgress,
  direction,
}: {
  items: GalleryItem[];
  scrollYProgress: MotionValue<number>;
  direction: 1 | -1;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const prevProgressRef = useRef<number>(0);
  const virtualScrollRef = useRef<number>(0);
  const lastWrittenRef = useRef<number>(0);
  const dragStateRef = useRef<{ active: boolean; startX: number; startScrollLeft: number }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
  });

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    prevProgressRef.current = scrollYProgress.get();

    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const initialLeft = direction === -1 ? Math.round(Math.min(maxScroll * 0.75, 190)) : 0;
    el.scrollLeft = initialLeft;
    virtualScrollRef.current = el.scrollLeft;
    lastWrittenRef.current = el.scrollLeft;
  }, [direction, scrollYProgress]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const el = trackRef.current;
    if (!el || reducedMotion || dragStateRef.current.active) {
      prevProgressRef.current = latest;
      return;
    }

    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      prevProgressRef.current = latest;
      return;
    }

    const deltaProgress = latest - prevProgressRef.current;
    prevProgressRef.current = latest;

    if (Math.abs(el.scrollLeft - lastWrittenRef.current) > 1.5) {
      virtualScrollRef.current = el.scrollLeft;
    }

    const travelPx = Math.min(maxScroll, 220);
    const nextScroll = Math.max(
      0,
      Math.min(maxScroll, virtualScrollRef.current + deltaProgress * travelPx * direction)
    );
    virtualScrollRef.current = nextScroll;
    el.scrollLeft = nextScroll;
    lastWrittenRef.current = el.scrollLeft;
  });

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
    };
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || e.pointerType !== "mouse") return;
    const el = trackRef.current;
    if (!el) return;
    const nextLeft = dragStateRef.current.startScrollLeft - (e.clientX - dragStateRef.current.startX);
    el.scrollLeft = nextLeft;
    virtualScrollRef.current = el.scrollLeft;
    lastWrittenRef.current = el.scrollLeft;
  };

  const endMouseDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    const el = trackRef.current;
    if (el) {
      virtualScrollRef.current = el.scrollLeft;
      lastWrittenRef.current = el.scrollLeft;
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    }
  };

  return (
    <div
      ref={trackRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endMouseDrag}
      onPointerCancel={endMouseDrag}
      className="cursor-grab overflow-x-auto select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex w-max gap-6 px-6 sm:px-10 lg:px-14">
        {items.map((item) => (
          <div
            key={item.title}
            className="relative h-52 w-[76vw] min-w-[270px] shrink-0 overflow-hidden rounded-sm border border-dark-hairline sm:h-64 sm:w-[32vw] sm:min-w-[320px] lg:w-[27vw]"
          >
            <ProjectVisualCanvas variant={item.variant} compact />
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between bg-charcoal/88 px-4 py-2.5 text-chalk backdrop-blur-xs">
              <span className="font-display text-sm font-semibold">{item.title}</span>
              <span className="text-xs text-chalk-muted">{item.subtitle}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ParallaxExperienceSection() {
  const galleryRef = useRef<HTMLDivElement>(null);
  const [openRoles, setOpenRoles] = useState<string[]>(["cure-culture"]);

  const toggleRole = (id: string) => {
    setOpenRoles((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const { scrollYProgress } = useScroll({
    target: galleryRef,
    offset: ["start end", "end start"],
  });

  return (
    <section className="bg-sage-stone text-ink">
      {/* Dual Opposite-Scrolling Colorful Engineering Visualization Strip */}
      <div ref={galleryRef} className="overflow-hidden border-b border-hairline bg-navy py-14 sm:py-20 dark:border-y dark:border-dark-hairline">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          <GalleryTrackRow items={GALLERY_TOP} scrollYProgress={scrollYProgress} direction={1} />
          <GalleryTrackRow items={GALLERY_BOTTOM} scrollYProgress={scrollYProgress} direction={-1} />
        </motion.div>
      </div>

      {/* Editorial Experience & Education Monograph Ledger on Warm Sage-Stone */}
      <div id="experience" className="scroll-mt-16 mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-14 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: "some" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-4 space-y-6"
          >
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Experience &amp; Academic Background
            </h2>
            <p className="max-w-[36ch] text-base text-ink-muted">
              Four engineering roles spanning founding GenAI product leadership, university ML research, production web delivery, and application security.
            </p>

            {/* Education List */}
            <div className="border-t border-hairline-strong pt-6 space-y-5">
              <p className="font-mono text-xs font-semibold text-vermilion dark:text-[#FF8562]">Education</p>
              {EDUCATION.map((edu, idx) => (
                <motion.div
                  key={edu.degree}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.06 * idx, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-1"
                >
                  <div className="font-display text-base font-semibold text-ink">
                    {edu.degree}
                  </div>
                  <div className="text-sm text-ink-muted">{edu.institution}</div>
                  <div className="font-mono text-xs text-ink-subtle tabular-nums">
                    {edu.location} · {edu.period}
                  </div>
                  {edu.note && (
                    <p className="pt-1 text-xs leading-relaxed text-ink-muted">{edu.note}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>

          <div className="lg:col-span-8 divide-y divide-hairline-strong border-y border-hairline-strong">
            {EXPERIENCES.map((exp, idx) => {
              const isOpen = openRoles.includes(exp.id);
              const accentColor = ROLE_COLORS[idx % ROLE_COLORS.length];
              const accentTextColor = ROLE_TEXT_VARS[idx % ROLE_TEXT_VARS.length];
              return (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: "some" }}
                  transition={{ duration: 0.45, delay: 0.05 * idx, ease: [0.22, 1, 0.36, 1] }}
                  className="py-6 sm:py-8"
                >
                  <button
                    type="button"
                    onClick={() => toggleRole(exp.id)}
                    aria-expanded={isOpen}
                    className="flex w-full flex-col gap-3 text-left sm:flex-row sm:items-start sm:justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                        <span
                          style={{ backgroundColor: accentColor }}
                          className="h-2 w-2 rounded-full"
                        />
                        <span className="font-mono tabular-nums">{exp.period}</span>
                        <span>·</span>
                        <span>{exp.location}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-ink">
                        {exp.role}
                      </h3>
                      <p className="text-sm font-semibold" style={{ color: accentTextColor }}>
                        {exp.company}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 self-start sm:self-center">
                      <span className="text-xs font-medium text-ink-muted">{exp.domain}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-hairline-strong"
                      >
                        <ChevronDown className="h-4 w-4 text-ink" />
                      </motion.span>
                    </div>
                  </button>

                  <p className="mt-3 max-w-[62ch] text-base font-medium text-ink">
                    {exp.impactHeadline}
                  </p>

                  <div
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "pointer-events-none grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <div className="pt-4 pb-1.5 space-y-4">
                        <p className="max-w-[62ch] text-sm leading-relaxed text-ink-muted">
                          {exp.narrative}
                        </p>
                        <ul className="space-y-1.5 text-sm text-ink-muted">
                          {exp.outcomes.map((out) => (
                            <li key={out} className="flex gap-2.5">
                              <span
                                style={{ backgroundColor: accentColor }}
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                              />
                              <span>{out}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="flex flex-wrap gap-1.5 pt-1 pb-0.5">
                          {exp.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-hairline-strong bg-ivory/75 px-2.5 py-0.5 text-xs text-ink dark:bg-[#141418]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Colorful 4-Column Disciplines Index */}
        <div className="mt-20 border-t border-hairline-strong pt-14">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {DISCIPLINES.map((group, idx) => (
              <motion.div
                key={group.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: "some" }}
                transition={{ duration: 0.45, delay: 0.06 * idx, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                <h3
                  style={{ color: ROLE_TEXT_VARS[idx % ROLE_TEXT_VARS.length] }}
                  className="font-display text-base font-bold"
                >
                  {group.name}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {group.items.join(" · ")}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
