"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Check, Copy } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { Magnetic } from "@/components/motion/Magnetic";
import { ContactForm } from "@/components/sections/ContactForm";
import { GitHubLogo, LinkedInLogo } from "@/components/ui/SocialLogos";
import { scrollToSection } from "@/lib/scroll";

/**
 * Dennis Snellenberg-inspired scroll-scrubbed curved dome transition
 * bridging the mineral-slate ledger into the deep charcoal footer & interactive contact stage.
 */
export function CurvedContactFooter() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [localClock, setLocalClock] = useState("Local Time");
  const [copied, setCopied] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end end"],
  });

  // Scroll-driven height of the curved overhang blending into the dark charcoal stage
  const curveHeight = useTransform(scrollYProgress, [0, 1], [110, 0]);

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat(undefined, {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          timeZoneName: "short",
        }).format(new Date());
        setLocalClock(formatted);
      } catch {
        setLocalClock("Local");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const copyField = (val: string, label: string) => {
    navigator.clipboard?.writeText(val);
    setCopied(label);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <div ref={containerRef} id="contact" className="scroll-mt-16 relative bg-charcoal text-chalk">
      {/* Scroll-Driven Curved Sage-Stone Dome matching Experience background */}
      <div className="relative w-full overflow-hidden bg-charcoal">
        <motion.div
          style={{ height: curveHeight }}
          className="relative w-[120%] -left-[10%] rounded-b-[50%] bg-sage-stone shadow-[0_40px_60px_rgba(0,0,0,0.45)]"
        />
      </div>

      <footer className="mx-auto max-w-[1440px] px-6 pt-16 pb-12 sm:px-10 lg:px-14 lg:pt-24">
        {/* 2-Column Editorial Contact Stage: Heading & Direct Pills + Message Form */}
        <div className="grid grid-cols-1 gap-12 border-b border-dark-hairline pb-16 lg:grid-cols-12 lg:items-start lg:gap-14 sm:pb-24">
          <div className="lg:col-span-5 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: "some" }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-sm text-chalk-muted">
                Available for Forward Deployed &amp; AI Engineering roles
              </p>
              <h2 className="mt-4 font-display text-5xl font-bold leading-[0.98] tracking-[-0.03em] text-chalk sm:text-6xl lg:text-[4.5rem]">
                Let&apos;s work
                <br />
                together
              </h2>
            </motion.div>

            {/* Direct Contact Copy Pills */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: "some" }}
              transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-wrap items-center gap-3"
            >
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => copyField(PROFILE.email, "email")}
                  className="inline-flex items-center gap-2.5 rounded-full border border-dark-hairline px-5 py-3 text-sm text-chalk transition hover:border-chalk hover:bg-charcoal-2 cursor-pointer"
                >
                  <span>{PROFILE.email}</span>
                  {copied === "email" ? (
                    <Check className="h-3.5 w-3.5 text-cobalt" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-chalk-muted" />
                  )}
                </button>
              </Magnetic>

              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => copyField(PROFILE.phone, "phone")}
                  className="inline-flex items-center gap-2.5 rounded-full border border-dark-hairline px-5 py-3 text-sm text-chalk tabular-nums transition hover:border-chalk hover:bg-charcoal-2 cursor-pointer"
                >
                  <span>{PROFILE.phone}</span>
                  {copied === "phone" ? (
                    <Check className="h-3.5 w-3.5 text-cobalt" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-chalk-muted" />
                  )}
                </button>
              </Magnetic>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>

        {/* Minimal Editorial Footer Meta Row */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: "some" }}
          transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 flex flex-col items-start justify-between gap-6 pt-2 text-xs text-chalk-muted sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-chalk-muted/70">Your Local Time</p>
            <p className="mt-1 font-mono text-chalk tabular-nums">{localClock}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-chalk">
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              title="GitHub"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-110 hover:opacity-90"
            >
              <GitHubLogo className="h-full w-full" />
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              title="LinkedIn"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm transition-transform hover:scale-110 hover:opacity-90"
            >
              <LinkedInLogo className="h-full w-full" />
            </a>
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              className="ml-2 cursor-pointer text-chalk-muted hover:text-chalk transition"
            >
              Back to top
            </button>
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
