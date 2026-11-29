import { describe, expect, it } from "vitest";
import { getCertificates, getExperience, getProjects } from "../src/lib/content";

describe("content", () => {
  const projects = getProjects();
  it("loads the five seeded projects in order with unique reelNames", () => {
    expect(projects).toHaveLength(5);
    const names = projects.map((p) => p.reelName);
    expect(new Set(names).size).toBe(names.length);
    const orders = projects.map((p) => p.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });
  it("never names the internship institution", () => {
    expect(JSON.stringify(projects)).not.toMatch(/BP3IP/i);
  });
  it("returns empty lists when no entries exist yet", () => {
    expect(getExperience()).toEqual([]);
    expect(getCertificates()).toEqual([]);
  });
});
