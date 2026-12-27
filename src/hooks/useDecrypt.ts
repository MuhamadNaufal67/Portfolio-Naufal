"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  SPIN_MS,
  lockedAt,
  nextProject,
  reduce,
  scrambleFrame,
  type DeckState,
  type Phase,
} from "@/lib/reel";
import { counterLabel } from "@/lib/reel";

const PAINT_MS = 45;

export function useDecrypt(projects: { reelName: string }[], counterText: (shown: number, n: number) => string = counterLabel) {
  const n = projects.length;
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [display, setDisplay] = useState("");
  const [index, setIndex] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const phaseRef = useRef<Phase>("idle");
  const deckRef = useRef<DeckState>({ deck: [], shown: 0, last: null });
  const rafRef = useRef<number | null>(null);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const press = useCallback(() => {
    if (n === 0) return;
    const current = phaseRef.current;
    if (current !== "idle" && current !== "printed") return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const picked = nextProject(deckRef.current, n, Math.random);
    deckRef.current = picked.state;
    const target = projects[picked.index].reelName;
    setIndex(picked.index);
    setShown(picked.state.shown);

    if (reduce(current, "press", reduced) === "printed") {
      setDisplay(target);
      setPhase("printed");
      return;
    }

    setPhase("spinning");
    const start = performance.now();
    let lastPaint = 0;
    let lastLocked = -1;

    const tick = (now: number) => {
      const elapsed = now - start;
      const locked = lockedAt(elapsed, target.length);
      if (elapsed >= SPIN_MS && phaseRef.current === "spinning") {
        setPhase(reduce("spinning", "spinDone", false));
      }
      if (locked >= target.length) {
        setDisplay(target);
        setPhase(reduce("locked", "lockDone", false));
        rafRef.current = null;
        return;
      }
      if (now - lastPaint > PAINT_MS || locked !== lastLocked) {
        setDisplay(scrambleFrame(target, locked, Math.random));
        lastPaint = now;
        lastLocked = locked;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [n, projects, setPhase]);

  return { phase, display, index, counter: counterText(shown, n), press };
}
