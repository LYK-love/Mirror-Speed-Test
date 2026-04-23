import { describe, it, expect } from "vitest";
import {
  MIRRORS,
  CATEGORY_LABELS,
  TOOL_COMMANDS,
  getMirrorsByCategory,
  getAllCategories,
} from "@/lib/mirrors";

describe("mirrors registry integrity", () => {
  it("has unique ids across all mirrors", () => {
    const ids = MIRRORS.map((m) => m.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("every mirror has required fields", () => {
    for (const m of MIRRORS) {
      expect(m.id).toBeTruthy();
      expect(m.name).toBeTruthy();
      expect(m.region).toBeTruthy();
      expect(m.category).toBeTruthy();
      expect(m.testUrl).toMatch(/^https?:\/\//);
      expect(m.sizeHint).toBeGreaterThan(0);
    }
  });

  it("contains at least one mirror per known category", () => {
    const categories = getAllCategories();
    expect(categories.length).toBeGreaterThanOrEqual(1);
    for (const cat of categories) {
      const list = getMirrorsByCategory(cat);
      expect(list.length, `category ${cat} should have mirrors`).toBeGreaterThan(0);
    }
  });

  it("provides detect/config for all tool categories", () => {
    const nonGeneral = getAllCategories().filter((c) => c !== "general");
    for (const cat of nonGeneral) {
      expect(TOOL_COMMANDS[cat]).toBeDefined();
      expect(TOOL_COMMANDS[cat].detect).toBeTruthy();
      expect(TOOL_COMMANDS[cat].config).toBeTruthy();
    }
  });

  it("has human-readable labels for all categories", () => {
    for (const cat of getAllCategories()) {
      expect(CATEGORY_LABELS[cat]).toBeTruthy();
      expect(CATEGORY_LABELS[cat].length).toBeGreaterThan(0);
    }
  });

  it("getMirrorsByCategory filters correctly", () => {
    const brewMirrors = getMirrorsByCategory("brew");
    expect(brewMirrors.every((m) => m.category === "brew")).toBe(true);
    expect(brewMirrors.length).toBeGreaterThan(0);
  });

  it("getMirrorsByCategory returns empty for unknown category", () => {
    // @ts-expect-error testing invalid input
    const result = getMirrorsByCategory("nonexistent");
    expect(result).toEqual([]);
  });

  it("mirror test URLs use HTTPS", () => {
    const nonHttps = MIRRORS.filter((m) => !m.testUrl.startsWith("https://"));
    expect(nonHttps).toHaveLength(0);
  });
});
