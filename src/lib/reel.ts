export type Rng = () => number;

export type DeckState = { deck: number[]; shown: number; last: number | null };
export type Phase = "idle" | "spinning" | "locked" | "printed";
export type ReelEvent = "press" | "spinDone" | "lockDone" | "printDone";

export const SPIN_MS = 1200;
export const LOCK_STAGGER_MS = 120;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";

export function createDeck(n: number, rng: Rng, avoidFirst?: number): number[] {
  const deck = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  if (n > 1 && avoidFirst !== undefined && deck[0] === avoidFirst) {
    [deck[0], deck[1]] = [deck[1], deck[0]];
  }
  return deck;
}

export function nextProject(state: DeckState, n: number, rng: Rng): { index: number; state: DeckState } {
  if (n <= 0) throw new Error("Cannot pick a project: there are no projects.");
  const cycleDone = state.deck.length !== n || state.shown >= n;
  const deck = cycleDone ? createDeck(n, rng, state.last ?? undefined) : state.deck;
  const shown = cycleDone ? 0 : state.shown;
  const index = deck[shown];
  return { index, state: { deck, shown: shown + 1, last: index } };
}

export function scrambleFrame(target: string, locked: number, rng: Rng): string {
  let out = "";
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (i < locked || ch === " ") out += ch;
    else out += GLYPHS[Math.floor(rng() * GLYPHS.length)];
  }
  return out;
}

export function lockedAt(elapsedMs: number, length: number): number {
  if (elapsedMs < SPIN_MS) return 0;
  return Math.min(length, Math.floor((elapsedMs - SPIN_MS) / LOCK_STAGGER_MS) + 1);
}

export function reduce(phase: Phase, event: ReelEvent, reducedMotion: boolean): Phase {
  switch (event) {
    case "press":
      if (phase !== "idle" && phase !== "printed") return phase;
      return reducedMotion ? "printed" : "spinning";
    case "spinDone":
      return phase === "spinning" ? "locked" : phase;
    case "lockDone":
      return phase === "locked" ? "printed" : phase;
    case "printDone":
      return phase;
  }
}

export function counterLabel(shown: number, n: number): string {
  return `${shown}/${n} projects`;
}
