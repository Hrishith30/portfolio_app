import { sendGAEvent } from "@next/third-parties/google";

const GA_ID_PATTERN = /^(G|AW|DC)-[A-Z0-9-]+$/i;
const DEFAULT_GA_ID = "G-181VEXW549";

const rawGaId = process.env.NEXT_PUBLIC_GA_ID?.trim() || DEFAULT_GA_ID;

/**
 * Validated Google Analytics 4 Measurement ID configured via `NEXT_PUBLIC_GA_ID`.
 */
export const GA_MEASUREMENT_ID = GA_ID_PATTERN.test(rawGaId) ? rawGaId : "";

/**
 * Sends a Google Analytics 4 event only when `NEXT_PUBLIC_GA_ID` is configured.
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (!GA_MEASUREMENT_ID || typeof window === "undefined") return;
  sendGAEvent("event", eventName, params ?? {});
}
