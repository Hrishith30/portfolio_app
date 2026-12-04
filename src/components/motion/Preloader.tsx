"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const GREETINGS = [
  "Columbia, MO",
  "Forward Deployed AI",
  "Hrishith Malgireddy",
];

/**
 * Editorial opening curtain with animated SVG bottom bezier sweep.
 * Respects reduced-motion and skips automatically on subsequent route hits in the same session.
 */
export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [dims, setDims] = useState({ width: 1440, height: 900 });

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || sessionStorage.getItem("hm-preloader-seen") === "1") {
      return;
    }

    sessionStorage.setItem("hm-preloader-seen", "1");
    (window as Window & { __hmPreloaderOpen?: boolean }).__hmPreloaderOpen = true;
    const initRaf = requestAnimationFrame(() => {
      setDims({ width: window.innerWidth, height: window.innerHeight });
      setVisible(true);
    });

    const t1 = setTimeout(() => setWordIndex(1), 280);
    const t2 = setTimeout(() => setWordIndex(2), 560);
    const t3 = setTimeout(() => {
      (window as Window & { __hmPreloaderOpen?: boolean }).__hmPreloaderOpen = false;
      window.dispatchEvent(new Event("hm-preloader-exit"));
      setVisible(false);
    }, 1120);

    return () => {
      cancelAnimationFrame(initRaf);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      (window as Window & { __hmPreloaderOpen?: boolean }).__hmPreloaderOpen = false;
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
          <motion.div
            key={wordIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
            className="relative z-10 flex items-center gap-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-cobalt" />
            <span>{GREETINGS[wordIndex]}</span>
          </motion.div>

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
