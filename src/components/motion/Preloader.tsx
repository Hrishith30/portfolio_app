"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const GREETINGS = [
  "Hrishith Malgireddy",
  "Forward Deployed AI Engineer",
] as const;

const WORD_DURATION_MS = 2000;
const TOTAL_PRELOADER_MS = WORD_DURATION_MS * GREETINGS.length;
const CURTAIN_CLEAR_MS = 380;

/**
 * Editorial opening curtain with animated SVG bottom bezier sweep.
 * Plays on every initial visit and reload while respecting reduced-motion preferences.
 */
export function Preloader() {
  const [visible, setVisible] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [dims, setDims] = useState({ width: 1440, height: 900 });

  useEffect(() => {
    const win = window as Window & { __hmPreloaderOpen?: boolean };
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      win.__hmPreloaderOpen = false;
      const hideRaf = requestAnimationFrame(() => {
        setVisible(false);
        window.dispatchEvent(new Event("hm-preloader-exit"));
      });
      return () => cancelAnimationFrame(hideRaf);
    }

    win.__hmPreloaderOpen = true;
    const initRaf = requestAnimationFrame(() => {
      setDims({ width: window.innerWidth, height: window.innerHeight });
      setVisible(true);
    });

    const t1 = setTimeout(() => setWordIndex(1), WORD_DURATION_MS);
    const t2 = setTimeout(() => {
      setVisible(false);
    }, TOTAL_PRELOADER_MS);
    const t3 = setTimeout(() => {
      win.__hmPreloaderOpen = false;
      window.dispatchEvent(new Event("hm-preloader-exit"));
    }, TOTAL_PRELOADER_MS + CURTAIN_CLEAR_MS);

    return () => {
      cancelAnimationFrame(initRaf);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      win.__hmPreloaderOpen = false;
    };
  }, []);

  const initialPath = `M0 0 L${dims.width} 0 L${dims.width} ${dims.height} Q${dims.width / 2} ${dims.height + 260} 0 ${dims.height} L0 0`;
  const targetPath = `M0 0 L${dims.width} 0 L${dims.width} ${dims.height} Q${dims.width / 2} ${dims.height} 0 ${dims.height} L0 0`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 0 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-charcoal text-chalk pointer-events-none"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={wordIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="relative z-10 flex max-w-full items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 text-center font-display text-[clamp(0.95rem,4.3vw,3rem)] font-semibold tracking-tight whitespace-nowrap"
            >
              <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0 rounded-full bg-cobalt" />
              <span>{GREETINGS[wordIndex]}</span>
            </motion.div>
          </AnimatePresence>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-[calc(100%+260px)] w-full fill-charcoal"
          >
            <motion.path
              initial={{ d: initialPath }}
              exit={{
                d: targetPath,
                transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
              }}
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
