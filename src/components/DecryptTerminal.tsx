"use client";

import { useEffect, useRef, useState } from "react";
import { useDecrypt } from "@/hooks/useDecrypt";
import type { Project } from "@/lib/schema";
import { DecryptKey, TerminalPanel } from "./TerminalPanel";

/** Decorative letter keys on the machine. They light up on hover and when the visitor types the letter. */
export const NAME_KEYS = ["N", "A", "U", "F", "A", "L"] as const;
/** Cap colour per letter key: a black key with a yellow letter, cream keys and red keys. */
const LETTER_STYLE = ["keycap-dark", "", "keycap-red", "", "keycap-red", "keycap-dark"] as const;

export type MachineLink = { label: string; href: string };

// Static class names (Tailwind needs them spelled out). Phones: links share one row and Decrypt
// takes the full row below. From sm up: links, then Decrypt spanning two columns, all in one row.
const DECK_GRID: Record<number, { grid: string; go: string }> = {
  0: { grid: "grid-cols-1 sm:grid-cols-2", go: "col-span-1 sm:col-span-2" },
  1: { grid: "grid-cols-1 sm:grid-cols-3", go: "col-span-1 sm:col-span-2" },
  2: { grid: "grid-cols-2 sm:grid-cols-4", go: "col-span-2 sm:col-span-2" },
  3: { grid: "grid-cols-3 sm:grid-cols-5", go: "col-span-3 sm:col-span-2" },
  4: { grid: "grid-cols-4 sm:grid-cols-6", go: "col-span-4 sm:col-span-2" },
};

/**
 * The hero machine: a yellow case around the decrypt terminal, with a keycap deck below the screen.
 * - Letter keys are decoration only (aria-hidden, not focusable).
 * - Link keys are real anchors, so they work without JS.
 * - The green key is the Decrypt control; it only renders once JS is running.
 */
export function DecryptTerminal({ projects, links = [] }: { projects: Project[]; links?: MachineLink[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { phase, display, index, counter, press } = useDecrypt(projects);
  const deck = DECK_GRID[Math.min(links.length, 4)];

  // Typing a letter that appears on the deck briefly lights those keys ("hover a key or just type").
  const [lit, setLit] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      const key = e.key.toUpperCase();
      if (!(NAME_KEYS as readonly string[]).includes(key)) return;
      setLit(key);
      clearTimeout(timer);
      timer = setTimeout(() => setLit(null), 220);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(timer);
    };
  }, []);

  // Pointer tilt: on devices with a fine pointer the machine turns a few degrees toward the cursor.
  // Off for touch screens and for anyone who prefers reduced motion; the static 3D pose stays.
  const machineRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = machineRef.current;
    if (!el) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const reset = () => {
      el.style.removeProperty("--tilt-x");
      el.style.removeProperty("--tilt-y");
    };
    const onMove = (e: PointerEvent) => {
      if (!ok.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.5)));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.5)));
        el.style.setProperty("--tilt-y", `${(dx * 7).toFixed(2)}deg`);
        el.style.setProperty("--tilt-x", `${(-dy * 5).toFixed(2)}deg`);
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      reset();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    ok.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ok.removeEventListener("change", reset);
    };
  }, []);

  return (
    <div className="machine-stage">
      <div aria-hidden="true" className="machine-floor" />
      <div ref={machineRef} data-machine className="machine">
        <div className="flex items-stretch gap-3 sm:gap-4">
          <div className="machine-bezel min-w-0 flex-1">
            <TerminalPanel
              ready={ready}
              phase={phase}
              display={display}
              project={index === null ? null : projects[index]}
              counter={counter}
              onPress={press}
              projects={projects}
              controls="external"
            />
          </div>
          <div aria-hidden="true" className="machine-side hidden sm:flex">
            <span className="machine-knob" />
            <span className="machine-grille">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} />
              ))}
            </span>
            <span className="machine-dial" />
          </div>
        </div>

        <div aria-hidden="true" className="machine-slot" />

        <div className="machine-deck">
          <div aria-hidden="true" className="grid grid-cols-6 gap-2 sm:gap-2.5">
            {NAME_KEYS.map((k, i) => (
              <span key={i} data-letter-key={k} data-lit={lit === k || undefined} className={`keycap keycap-letter ${LETTER_STYLE[i] ?? ""}`}>
                {k}
              </span>
            ))}
          </div>
          <nav aria-label="Machine shortcuts" className={`mt-2 grid gap-2 sm:mt-2.5 sm:gap-2.5 ${deck.grid}`}>
            {links.map((l) => (
              <a key={l.href} href={l.href} data-link-key className="keycap keycap-link">
                {l.label}
              </a>
            ))}
            {ready && (
              <div className={`grid ${deck.go}`}>
                <DecryptKey phase={phase} onPress={press} variant="keycap" />
              </div>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
