import { describe, expect, it } from "vitest";
import {
  counterLabel,
  createDeck,
  lockedAt,
  nextProject,
  reduce,
  scrambleFrame,
  type DeckState,
} from "../src/lib/reel";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const empty: DeckState = { deck: [], shown: 0, last: null };

describe("createDeck", () => {
  it("is a permutation of 0..n-1", () => {
    for (let n = 1; n <= 8; n++) {
      const d = createDeck(n, seeded(n));
      expect([...d].sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
    }
  });
  it("avoids starting with avoidFirst when n > 1", () => {
    for (let seed = 1; seed < 50; seed++) {
      expect(createDeck(4, seeded(seed), 2)[0]).not.toBe(2);
    }
  });
});

describe("nextProject", () => {
  it("shows every project once per cycle, then restarts without an immediate repeat", () => {
    const rng = seeded(7);
    const n = 5;
    let state = empty;
    const order: number[] = [];
    for (let i = 0; i < n * 3; i++) {
      const r = nextProject(state, n, rng);
      order.push(r.index);
      state = r.state;
    }
    for (let c = 0; c < 3; c++) {
      expect(new Set(order.slice(c * n, c * n + n)).size).toBe(n);
    }
    for (let i = 1; i < order.length; i++) expect(order[i]).not.toBe(order[i - 1]);
  });
  it("counter wraps to 1 at the start of a new cycle", () => {
    const rng = seeded(3);
    let state = empty;
    const shown: number[] = [];
    for (let i = 0; i < 7; i++) {
      const r = nextProject(state, 3, rng);
      shown.push(r.state.shown);
      state = r.state;
    }
    expect(shown).toEqual([1, 2, 3, 1, 2, 3, 1]);
  });
  it("handles n = 1", () => {
    const rng = seeded(1);
    let state = empty;
    for (let i = 0; i < 3; i++) {
      const r = nextProject(state, 1, rng);
      expect(r.index).toBe(0);
      expect(r.state.shown).toBe(1);
      state = r.state;
    }
  });
  it("throws a clear error for n = 0", () => {
    expect(() => nextProject(empty, 0, seeded(1))).toThrow(/no projects/i);
  });
});

describe("scrambleFrame", () => {
  it("keeps locked chars and spaces", () => {
    const out = scrambleFrame("AB C", 2, seeded(5));
    expect(out).toHaveLength(4);
    expect(out.startsWith("AB")).toBe(true);
    expect(out[2]).toBe(" ");
  });
  it("fully locked equals target", () => {
    expect(scrambleFrame("MOOROOL", 7, seeded(5))).toBe("MOOROOL");
  });
});

describe("lockedAt", () => {
  it("waits 1200ms then locks one char per 120ms", () => {
    expect(lockedAt(1199, 5)).toBe(0);
    expect(lockedAt(1200, 5)).toBe(1);
    expect(lockedAt(1320, 5)).toBe(2);
    expect(lockedAt(99999, 5)).toBe(5);
  });
});

describe("reduce", () => {
  it("ignores press while busy", () => {
    expect(reduce("spinning", "press", false)).toBe("spinning");
    expect(reduce("locked", "press", false)).toBe("locked");
  });
  it("accepts press when idle or printed", () => {
    expect(reduce("idle", "press", false)).toBe("spinning");
    expect(reduce("printed", "press", false)).toBe("spinning");
  });
  it("skips animation for reduced motion", () => {
    expect(reduce("idle", "press", true)).toBe("printed");
    expect(reduce("printed", "press", true)).toBe("printed");
  });
  it("advances spinning -> locked -> printed", () => {
    expect(reduce("spinning", "spinDone", false)).toBe("locked");
    expect(reduce("locked", "lockDone", false)).toBe("printed");
  });
});

describe("counterLabel", () => {
  it("formats n/N", () => {
    expect(counterLabel(3, 5)).toBe("3/5 projects");
  });
});
