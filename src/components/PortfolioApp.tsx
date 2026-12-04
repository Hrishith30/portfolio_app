"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { Preloader } from "@/components/motion/Preloader";
import { EditorialHeader } from "@/components/layout/EditorialHeader";
import {
  clearUrlHash,
  getSectionScrollTarget,
  SCROLL_EVENT,
  ScrollRequestDetail,
  scrollToSection,
} from "@/lib/scroll";
import { EditorialHero } from "@/components/sections/EditorialHero";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { WorkIndexSection } from "@/components/sections/WorkIndexSection";
import { ParallaxExperienceSection } from "@/components/sections/ParallaxExperienceSection";
import { CurvedContactFooter } from "@/components/sections/CurvedContactFooter";

export function PortfolioApp() {
  // Smooth inertia scroll via Lenis (disabled automatically if prefers-reduced-motion)
  useEffect(() => {
    const rawHash = window.location.hash;
    const initialId = rawHash ? decodeURIComponent(rawHash.slice(1)) : null;
    if (rawHash) {
      clearUrlHash();
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      if (initialId && initialId !== "top") {
        requestAnimationFrame(() => scrollToSection(initialId, true));
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const alignToSection = (sectionId: string, immediate = false) => {
      const targetY = getSectionScrollTarget(sectionId);
      if (targetY === null) return;
      lenis.scrollTo(targetY, { immediate });
    };

    const handleScrollRequest = (e: Event) => {
      const detail = (e as CustomEvent<ScrollRequestDetail>).detail;
      if (!detail?.id) return;
      e.preventDefault();
      alignToSection(detail.id, Boolean(detail.immediate));
    };
    window.addEventListener(SCROLL_EVENT, handleScrollRequest);

    const handleAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;

      const id = hash.slice(1);
      if (id !== "top" && !document.getElementById(id)) return;

      e.preventDefault();
      clearUrlHash();
      alignToSection(id);
    };
    document.addEventListener("click", handleAnchorClick);

    let initialHashRaf = 0;
    if (initialId && initialId !== "top") {
      initialHashRaf = requestAnimationFrame(() => alignToSection(initialId, true));
    }

    const handleScrollLock = (e: Event) => {
      const locked = Boolean((e as CustomEvent<boolean>).detail);
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    window.addEventListener("hm-lenis-lock", handleScrollLock);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(initialHashRaf);
      window.removeEventListener(SCROLL_EVENT, handleScrollRequest);
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("hm-lenis-lock", handleScrollLock);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Preloader />
      <EditorialHeader />
      <main>
        <EditorialHero />
        <ManifestoSection />
        <WorkIndexSection />
        <ParallaxExperienceSection />
      </main>
      <CurvedContactFooter />
    </MotionConfig>
  );
}
