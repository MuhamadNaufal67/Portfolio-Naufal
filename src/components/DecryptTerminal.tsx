"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useDecrypt } from "@/hooks/useDecrypt";
import type { Project } from "@/lib/schema";
import { useT } from "./I18n";
import { DecryptKey, TerminalPanel } from "./TerminalPanel";

export type MachineLink = { label: string; href: string };

type Tone = "dark" | "cream" | "red";
/** One letter key. `link` is the index into the machine's links that this key opens, if any. */
type KeySpec = { ch: string; tone: Tone; link?: number };

/**
 * The keyboard spells PORTFOLIO over two rows. Three keys double as links (Work, Certificates,
 * Contact) and carry a small label; a fourth link, when the site has one, goes on the last key.
 */
export const MACHINE_KEYS: readonly KeySpec[] = [
  { ch: "P", tone: "dark", link: 0 },
  { ch: "O", tone: "cream" },
  { ch: "R", tone: "red", link: 1 },
  { ch: "T", tone: "cream" },
  { ch: "F", tone: "dark", link: 2 },
  { ch: "O", tone: "cream" },
  { ch: "L", tone: "red" },
  { ch: "I", tone: "cream" },
  { ch: "O", tone: "dark", link: 3 },
];
const ROW_1 = 5;
/**
 * Slices that make the case behind the monitor face (see .machine-slice in globals.css). Each one is its own
 * composited layer, so the count is a performance budget: 40 made scrolling stutter (about 4x slower frames),
 * while 12 looks the same to the eye. The count reaches the CSS through the --n custom property.
 */
export const SLICE_COUNT = 12;
const SLICES = Array.from({ length: SLICE_COUNT }, (_, i) => i + 1);

const TONE_CLASS: Record<Tone, string> = { dark: "keycap-dark", cream: "", red: "keycap-red" };

/**
 * The hero machine: a desktop retro console built from real 3D planes (CSS only).
 * - The monitor's front face holds the decrypt terminal; a stack of slices behind it forms the
 *   rounded case, so its top and right side join the face with the same rounded corners.
 * - A sloped keyboard deck sits in front, with a front lip and a side wedge that joins the case.
 * - Letter keys without a link are decoration (aria-hidden). Link keys are real anchors, so they
 *   work without JS. The wide black key is the Decrypt control; it renders once JS runs.
 */
export function DecryptTerminal({
  projects,
  links = [],
  greeting,
}: {
  projects: Project[];
  links?: MachineLink[];
  greeting?: { title: string; line: string };
}) {
  const dict = useT();
  const t = dict.terminal;
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const { phase, display, index, counter, press } = useDecrypt(projects, t.counter);

  // Typing a letter that appears on the keyboard briefly presses those keys ("or just start typing").
  const [lit, setLit] = useState<string | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const letters = new Set(MACHINE_KEYS.map((k) => k.ch));
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable]")) return;
      const key = e.key.toUpperCase();
      if (!letters.has(key)) return;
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
        el.style.setProperty("--tilt-y", `${(dx * 6).toFixed(2)}deg`);
        el.style.setProperty("--tilt-x", `${(-dy * 4).toFixed(2)}deg`);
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

  const renderKey = (k: KeySpec, i: number) => {
    const className = `keycap keycap-letter ${TONE_CLASS[k.tone]}`;
    const link = k.link === undefined ? undefined : links[k.link];
    const isLit = lit === k.ch || undefined;
    if (link) {
      // The small label is the accessible name; the big letter is decoration.
      return (
        <a key={i} href={link.href} data-letter-key={k.ch} data-link-key data-lit={isLit} className={className}>
          <span aria-hidden="true" className="keycap-char">
            {k.ch}
          </span>
          <span className="keycap-sub">{link.label}</span>
        </a>
      );
    }
    return (
      <span key={i} aria-hidden="true" data-letter-key={k.ch} data-lit={isLit} className={className}>
        <span className="keycap-char">{k.ch}</span>
      </span>
    );
  };

  return (
    <div className="machine-stage">
      <div aria-hidden="true" className="machine-floor" />
      <div ref={machineRef} data-machine data-machine-phase={ready ? phase : "static"} className="machine">
        {/* Monitor front face (in normal flow, so its height follows the terminal). */}
        <div className="machine-monitor">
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
                greeting={greeting}
              />
            </div>
            <div aria-hidden="true" className="machine-side hidden sm:flex">
              <span className="machine-knob" />
              <span className="machine-grille">
                {Array.from({ length: 6 }, (_, i) => (
                  <span key={i} />
                ))}
              </span>
              <span className="machine-dial" />
            </div>
          </div>
          <div aria-hidden="true" className="machine-slot-row">
            <span className="machine-slot">
              <span className="machine-lever" />
            </span>
          </div>
        </div>

        {/* Room for the keyboard wedge below the monitor; the 3D faces are positioned against it. */}
        <div aria-hidden="true" className="machine-spacer" />
        {SLICES.map((i) => (
          <i key={i} aria-hidden="true" className="machine-slice" style={{ "--i": i, "--n": SLICE_COUNT } as CSSProperties} />
        ))}
        <div aria-hidden="true" className="machine-vents" />
        <div aria-hidden="true" className="machine-face-side" />
        <div aria-hidden="true" className="machine-face-lip" />

        {/* Sloped keyboard deck. */}
        <div className="machine-deck">
          <span aria-hidden="true" className="deck-screw deck-screw-l" />
          <span aria-hidden="true" className="deck-screw deck-screw-r" />
          <nav aria-label={dict.keys.aria} className="deck-keys">
            {MACHINE_KEYS.slice(0, ROW_1).map((k, i) => renderKey(k, i))}
            <span aria-hidden="true" className="deck-comb" />
            {MACHINE_KEYS.slice(ROW_1).map((k, i) => renderKey(k, i + ROW_1))}
            {ready && (
              <div className="deck-go">
                <DecryptKey phase={phase} onPress={press} variant="keycap" />
              </div>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
