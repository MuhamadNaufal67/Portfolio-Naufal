import { describe, expect, it } from "vitest";
import { certificateSchema, projectButtons, projectSchema } from "../src/lib/schema";

const base = {
  title: "Demo Project",
  reelName: "DEMO PROJECT",
  summary: "A short one-sentence summary.",
  stack: ["Laravel"],
  order: 1,
};
const live = "https://example.vercel.app";
const repo = "https://github.com/MuhamadNaufal67/demo";

describe("projectSchema status rules", () => {
  it("live needs both urls", () => {
    expect(projectSchema.safeParse({ ...base, status: "live", liveUrl: live, repoUrl: repo }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "live", liveUrl: live }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "live", repoUrl: repo }).success).toBe(false);
  });
  it("repo needs repoUrl and forbids liveUrl", () => {
    expect(projectSchema.safeParse({ ...base, status: "repo", repoUrl: repo }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "repo" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "repo", repoUrl: repo, liveUrl: live }).success).toBe(false);
  });
  it("demo needs liveUrl and forbids repoUrl", () => {
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: live }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "demo" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: live, repoUrl: repo }).success).toBe(false);
  });
  it("private forbids both urls", () => {
    expect(projectSchema.safeParse({ ...base, status: "private" }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "private", liveUrl: live }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "private", repoUrl: repo }).success).toBe(false);
  });
});

describe("projectSchema fields", () => {
  const ok = { ...base, status: "private" as const };
  it("reelName: A-Z 0-9 space, 1..16", () => {
    expect(projectSchema.safeParse({ ...ok, reelName: "a" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "A".repeat(17) }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "ÉMOJI 😀" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "A".repeat(16) }).success).toBe(true);
  });
  it("summary max 120", () => {
    expect(projectSchema.safeParse({ ...ok, summary: "x".repeat(120) }).success).toBe(true);
    expect(projectSchema.safeParse({ ...ok, summary: "x".repeat(121) }).success).toBe(false);
  });
  it("urls must be https", () => {
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: "http://a.com" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: "not a url" }).success).toBe(false);
  });
  it("allows an empty stack", () => {
    expect(projectSchema.safeParse({ ...ok, stack: [] }).success).toBe(true);
  });
});

describe("projectButtons", () => {
  const p = (status: "live" | "repo" | "demo" | "private") =>
    projectSchema.parse({
      ...base,
      status,
      ...(status === "live" ? { liveUrl: live, repoUrl: repo } : {}),
      ...(status === "repo" ? { repoUrl: repo } : {}),
      ...(status === "demo" ? { liveUrl: live } : {}),
    });
  it("maps statuses to buttons", () => {
    expect(projectButtons(p("live")).map((b) => b.label)).toEqual(["Live Demo", "Repo"]);
    expect(projectButtons(p("repo")).map((b) => b.label)).toEqual(["Repo"]);
    expect(projectButtons(p("demo")).map((b) => b.label)).toEqual(["Live Demo"]);
    expect(projectButtons(p("private"))).toEqual([]);
  });
});

describe("certificateSchema", () => {
  it("requires YYYY-MM", () => {
    const c = { title: "T", issuer: "I", image: "/certificates/a.png" };
    expect(certificateSchema.safeParse({ ...c, issued: "2026-03" }).success).toBe(true);
    expect(certificateSchema.safeParse({ ...c, issued: "2026-13" }).success).toBe(false);
    expect(certificateSchema.safeParse({ ...c, issued: "03/2026" }).success).toBe(false);
  });
});
