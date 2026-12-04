"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { PROJECTS, ProjectItem } from "@/data/portfolio";
import { ProjectVisualCanvas } from "@/components/graphics/ProjectVisualEngine";
import { trackEvent } from "@/lib/analytics";

const emptySubscribe = () => () => {};

function accentTextVar(hex: string) {
  if (hex === "#3C54D4") return "var(--color-proj-cobalt)";
  if (hex === "#D44C27") return "var(--color-accent-vermilion)";
  if (hex === "#2F6B55") return "var(--color-proj-jade)";
  return hex;
}

/**
 * Editorial Project Showcase pairing full-color real-time Canvas 2D neural/vector/OpenCV
 * visualizations directly alongside each project thesis, plus interactive case study modal.
 */
export function WorkIndexSection() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const openProjectStudy = (project: ProjectItem) => {
    trackEvent("project_case_study_open", {
      project_id: project.id,
      project_title: project.title,
    });
    setSelectedProject(project);
  };

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const locked = selectedProject !== null;
    window.dispatchEvent(new CustomEvent("hm-lenis-lock", { detail: locked }));
    document.documentElement.style.overflow = locked ? "hidden" : "";
    document.body.style.overflow = locked ? "hidden" : "";

    let focusRaf = 0;
    if (locked) {
      focusRaf = requestAnimationFrame(() => dialogRef.current?.focus());
    }

    const overlayEl = overlayRef.current;
    const onWheel = (e: WheelEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || !dialog.contains(e.target as Node)) {
        e.preventDefault();
        return;
      }
      const canScroll = dialog.scrollHeight > dialog.clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        return;
      }
      const atTop = dialog.scrollTop <= 0 && e.deltaY < 0;
      const atBottom =
        dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 1 && e.deltaY > 0;
      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    if (locked && overlayEl) {
      overlayEl.addEventListener("wheel", onWheel, { passive: false });
    }

    return () => {
      cancelAnimationFrame(focusRaf);
      overlayEl?.removeEventListener("wheel", onWheel);
      window.dispatchEvent(new CustomEvent("hm-lenis-lock", { detail: false }));
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [selectedProject]);

  const drawerModal = (
    <AnimatePresence>
      {selectedProject && (
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-lenis-prevent
          className="fixed inset-0 z-[120] flex items-center justify-center bg-charcoal/70 p-4 backdrop-blur-sm overscroll-contain"
          onClick={() => setSelectedProject(null)}
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={selectedProject.title}
            className="max-h-[88dvh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-sm bg-ivory p-6 text-ink shadow-2xl sm:p-10 focus:outline-none dark:border dark:border-dark-hairline dark:bg-[#0C0C10]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline pb-6">
              <div>
                <p className="font-mono text-xs font-semibold" style={{ color: accentTextVar(selectedProject.accentHex) }}>
                  {selectedProject.index} · {selectedProject.discipline} · {selectedProject.year}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project study"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline-strong text-ink transition hover:bg-charcoal hover:text-chalk cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-6 h-64 sm:h-72 w-full overflow-hidden rounded-sm border border-hairline">
              <ProjectVisualCanvas variant={selectedProject.artVariant} />
            </div>

            <div className="mt-6 space-y-5">
              <p className="font-display text-xl font-medium leading-snug text-ink">
                {selectedProject.lead}
              </p>
              <p className="text-base leading-relaxed text-ink-muted">
                {selectedProject.story}
              </p>

              <div className="border-t border-hairline pt-5">
                <h4 className="font-display text-sm font-semibold text-ink">
                  Key Outcomes
                </h4>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {selectedProject.outcomes.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        style={{ backgroundColor: selectedProject.accentHex }}
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-hairline pt-5">
                {selectedProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-hairline-strong px-3 py-1 text-xs font-medium text-ink"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section id="work" className="scroll-mt-14 bg-ivory py-20 text-ink sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-hairline-strong pb-5"
        >
          <div>
            <p className="font-mono text-xs font-semibold text-cobalt dark:text-[#809BFF]">
              Selected Systems &amp; Research
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Live Project Architectures
            </h2>
          </div>
          <span className="text-sm text-ink-muted">
            Interactive vector, neural graph, and OpenCV facial recognition visualizations
          </span>
        </motion.div>

        <div className="divide-y divide-hairline-strong border-b border-hairline-strong">
          {PROJECTS.map((project, index) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: "some" }}
              transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 items-center gap-8 py-12 lg:grid-cols-12 lg:gap-12 lg:py-16"
            >
              {/* Left Editorial Description & Color Accent */}
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-3">
                  <span
                    style={{ backgroundColor: project.accentHex }}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold text-chalk"
                  >
                    {project.index}
                  </span>
                  <span className="text-sm font-semibold" style={{ color: accentTextVar(project.accentHex) }}>
                    {project.discipline}
                  </span>
                  <span className="font-mono text-xs text-ink-subtle">· {project.year}</span>
                </div>

                <h3 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  {project.title}
                </h3>

                <p className="max-w-[54ch] text-base leading-relaxed text-ink-muted">
                  {project.lead}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-hairline-strong bg-stone/70 px-3 py-1 text-xs font-medium text-ink dark:bg-[#141418]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openProjectStudy(project)}
                    style={{ backgroundColor: project.accentHex }}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-chalk transition hover:opacity-90 cursor-pointer"
                  >
                    <span>Read case study</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Right Live Domain-Specific Graphic Canvas */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: false, amount: "some" }}
                transition={{ duration: 0.55, delay: 0.08 + index * 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-6"
              >
                <button
                  type="button"
                  onClick={() => openProjectStudy(project)}
                  aria-label={`Read case study for ${project.title}`}
                  className="group relative block h-72 w-full overflow-hidden rounded-sm border border-hairline-strong text-left shadow-lg transition-transform duration-300 hover:-translate-y-1 sm:h-80 cursor-pointer"
                >
                  <ProjectVisualCanvas variant={project.artVariant} />
                </button>
              </motion.div>
            </motion.article>
          ))}
        </div>
      </div>

      {isMounted ? createPortal(drawerModal, document.body) : null}
    </section>
  );
}
