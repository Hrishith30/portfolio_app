"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Magnetic } from "@/components/motion/Magnetic";
import { PROFILE } from "@/data/portfolio";
import { scrollToSection } from "@/lib/scroll";

const LINKS = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

type SectionId = (typeof LINKS)[number]["id"] | null;

const [FIRST_NAME, ...REST_NAME] = PROFILE.shortName.split(" ");
const LAST_NAME = REST_NAME.join(" ");

export function EditorialHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<SectionId>(null);

  useEffect(() => {
    let rafId = 0;

    const updateNavState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 24);

      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 48;
      if (nearBottom) {
        setActiveId("contact");
        return;
      }

      const triggerY = window.innerHeight * 0.36;
      let current: SectionId = null;
      for (const link of LINKS) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          current = link.id;
        }
      }
      setActiveId(current);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateNavState);
      }
    };

    updateNavState();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  const brandContent = (
    <>
      <span className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-105">
        <Image
          src="/portrait.jpg"
          alt=""
          width={64}
          height={64}
          unoptimized
          className="block h-full w-full object-cover object-[47%_54%] scale-125"
        />
      </span>
      <span className="font-display text-[13px] sm:text-sm font-semibold leading-none tracking-tight text-ink">
        {FIRST_NAME}
        {LAST_NAME ? (
          <span className="hidden min-[440px]:inline"> {LAST_NAME}</span>
        ) : null}
      </span>
    </>
  );
  const brandClass =
    "group flex cursor-pointer items-center gap-2 sm:gap-2.5 rounded-full pr-1 sm:pr-2 whitespace-nowrap";

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-[64px] sm:h-[84px] w-full items-center pointer-events-none">
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-10 lg:px-14">
        <div
          className={`pointer-events-auto flex w-full items-center justify-between gap-2 rounded-full border px-2.5 py-1.5 sm:px-4 sm:py-2 transition-[background-color,border-color,box-shadow] duration-300 ${
            scrolled
              ? "border-ink/20 bg-ivory/92 backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(21,27,43,0.22),0_2px_8px_-2px_rgba(21,27,43,0.10),inset_0_1px_0_rgba(255,255,255,0.75)] dark:border-white/15 dark:bg-[#0D0D10]/90 dark:shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
              : "border-hairline-strong/70 bg-ivory/65 backdrop-blur-md shadow-[0_4px_14px_-6px_rgba(22,23,26,0.08),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-white/14 dark:bg-[#0A0A0D]/58 dark:shadow-[0_4px_14px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)]"
          }`}
        >
          <Magnetic strength={0.14} className="self-center">
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className={brandClass}
              aria-label={`${PROFILE.shortName} — Scroll to top`}
            >
              {brandContent}
            </button>
          </Magnetic>

          <nav
            aria-label="Primary"
            className="flex items-center gap-0.5 sm:gap-1 rounded-full border border-hairline bg-stone/85 p-0.5 sm:p-1 dark:border-white/12 dark:bg-[#000000]/90"
          >
            {LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative inline-flex cursor-pointer items-center rounded-full px-2.5 py-1 sm:px-4 sm:py-1.5 text-xs sm:text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? "text-chalk"
                      : "text-ink-muted hover:bg-ivory/75 hover:text-ink dark:hover:bg-[#18181C]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="editorial-nav-active"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute inset-0 z-0 rounded-full bg-charcoal shadow-xs dark:bg-cobalt"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
