"use client";

import { useEffect, useRef, useState } from "react";
import { GripVertical, Moon, Sun } from "lucide-react";

const THEME_KEY = "hm-theme";
const POS_KEY = "hm-toggle-pos";
const EDGE_MARGIN = 14;

type ThemeMode = "light" | "dark";

interface Point {
  x: number;
  y: number;
}

function clampPosition(x: number, y: number, w: number, h: number): Point {
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - w - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - h - EDGE_MARGIN);
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(EDGE_MARGIN, y), maxY),
  };
}

function defaultPosition(w: number, h: number): Point {
  return clampPosition(
    window.innerWidth - w - 24,
    window.innerHeight - h - 72,
    w,
    h
  );
}

/**
 * Draggable floating Light/Dark theme toggle button.
 * Dragged placement persists across reloads in localStorage and re-clamps on viewport resize;
 * quick click/tap or keyboard activation switches between Light and Dark themes.
 */
export function ThemeFloatingToggle() {
  const btnRef = useRef<HTMLButtonElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const handledPointerRef = useRef(false);

  const [theme, setTheme] = useState<ThemeMode | null>(null);
  const [pos, setPos] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const syncInitial = requestAnimationFrame(() => {
      const storedTheme = localStorage.getItem(THEME_KEY);
      const isDark =
        storedTheme === "dark" ||
        document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");

      const elWidth = 72;
      const elHeight = 44;
      let nextPos = defaultPosition(elWidth, elHeight);
      try {
        const raw = localStorage.getItem(POS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Point>;
          if (typeof parsed.x === "number" && typeof parsed.y === "number") {
            nextPos = clampPosition(parsed.x, parsed.y, elWidth, elHeight);
          }
        }
      } catch {
        // Ignore invalid persisted coordinates and keep clean corner default
      }
      setPos(nextPos);
    });

    const handleResize = () => {
      const el = btnRef.current;
      const w = el?.offsetWidth ?? 72;
      const h = el?.offsetHeight ?? 44;
      setPos((prev) => (prev ? clampPosition(prev.x, prev.y, w, h) : null));
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(syncInitial);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    setTheme((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      root.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      return next;
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("theme-switching");
      });
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (!pos) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    const el = btnRef.current;
    if (!drag || drag.pointerId !== e.pointerId || !el) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      setDragging(true);
    }
    if (drag.moved) {
      setPos(
        clampPosition(
          drag.originX + dx,
          drag.originY + dy,
          el.offsetWidth,
          el.offsetHeight
        )
      );
    }
  };

  const finishPointer = (
    e: React.PointerEvent<HTMLButtonElement>,
    cancelled = false
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    handledPointerRef.current = true;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (cancelled) return;

    if (drag.moved) {
      const el = btnRef.current;
      if (el) {
        const finalPos = clampPosition(
          drag.originX + (e.clientX - drag.startX),
          drag.originY + (e.clientY - drag.startY),
          el.offsetWidth,
          el.offsetHeight
        );
        setPos(finalPos);
        try {
          localStorage.setItem(POS_KEY, JSON.stringify(finalPos));
        } catch {}
      }
    } else {
      toggleTheme();
    }
  };

  const handleClick = () => {
    // Keyboard activation (Enter/Space) or non-pointer click when pointer handler did not run
    if (handledPointerRef.current) {
      handledPointerRef.current = false;
      return;
    }
    toggleTheme();
  };

  if (!pos || !theme) return null;

  const isDark = theme === "dark";

  return (
    <button
      ref={btnRef}
      type="button"
      data-theme-toggle
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title="Click to switch Light/Dark mode · Drag to place anywhere"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishPointer(e, false)}
      onPointerCancel={(e) => finishPointer(e, true)}
      onClick={handleClick}
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        touchAction: "none",
      }}
      className={`fixed z-[90] inline-flex h-11 select-none items-center gap-1.5 rounded-full border px-3.5 backdrop-blur-md transition-colors duration-200 ${
        dragging ? "cursor-grabbing scale-105" : "cursor-grab"
      } ${
        isDark
          ? "border-white/25 bg-chalk/95 text-[#13161F] shadow-[0_12px_30px_-6px_rgba(0,0,0,0.68)] hover:bg-cobalt hover:text-chalk hover:border-cobalt"
          : "border-dark-hairline bg-charcoal/92 text-chalk shadow-[0_12px_28px_-6px_rgba(19,22,31,0.38)] hover:bg-cobalt hover:border-cobalt"
      }`}
    >
      <GripVertical aria-hidden="true" className="h-3.5 w-3.5 opacity-55" />
      {isDark ? (
        <Sun aria-hidden="true" className="h-4 w-4" />
      ) : (
        <Moon aria-hidden="true" className="h-4 w-4" />
      )}
    </button>
  );
}
