/**
 * Gather pipeline tests — exercise the gathering pipeline end-to-end.
 * Uses the stub adapter (no API key needed).
 */

import { describe, it, expect } from "vitest";
import { gatherForBrand } from "@/lib/gather";
import { Brand, SCHEMA_VERSION } from "@/lib/types";
import { currentWeekHorizon, horizonForDate } from "@/lib/time";

const testBrand: Brand = {
  id: "test_brand_gather",
  name: "Vitest",
  slug: "vitest",
  description: "A test framework",
  color: "#6366f1",
  keywords: ["Vitest", "vitest testing"],
  createdAt: new Date().toISOString(),
  schemaVersion: SCHEMA_VERSION,
};

describe("Gather pipeline", () => {
  it("gatherForBrand returns a GatherResult with mentions", async () => {
    const result = await gatherForBrand(testBrand);
    expect(result.brandId).toBe(testBrand.id);
    expect(result.mentions.length).toBeGreaterThan(0);
    expect(result.gatheredAt).toBeTruthy();
    expect(result.horizon.weekStart).toBeTruthy();
    expect(result.horizon.weekEnd).toBeTruthy();
  });

  it("each mention has the required fields including sourceType and sentiment", async () => {
    const result = await gatherForBrand(testBrand);
    for (const m of result.mentions) {
      expect(m.title).toBeTruthy();
      expect(m.url).toBeTruthy();
      expect(m.snippet).toBeTruthy();
      expect(m.source).toBeTruthy();
      expect(["news", "social", "forum", "blog", "review", "video"]).toContain(m.sourceType);
      expect(["positive", "negative", "neutral", "mixed"]).toContain(m.sentiment);
    }
  });

  it("deduplicates mentions by URL across keywords", async () => {
    const brandWithDuplicateKeywords: Brand = {
      ...testBrand,
      keywords: ["Vitest", "Vitest"], // same keyword twice → would produce duplicate URLs
    };
    const result = await gatherForBrand(brandWithDuplicateKeywords);
    const urls = result.mentions.map((m) => m.url);
    const uniqueUrls = new Set(urls);
    expect(urls.length).toBe(uniqueUrls.size);
  });

  it("accepts an explicit horizon and uses it", async () => {
    // June 16 is a Tuesday → Monday of that week is June 15
    const horizon = horizonForDate(new Date("2026-06-16T00:00:00Z"));
    const result = await gatherForBrand(testBrand, horizon);
    expect(result.horizon.weekStart).toBe(horizon.weekStart);
    expect(result.horizon.weekEnd).toBe(horizon.weekEnd);
    expect(result.horizon.label).toBe(horizon.label);
  });

  it("returns empty mentions gracefully for a brand with no keywords", async () => {
    const emptyBrand: Brand = { ...testBrand, keywords: [] };
    const result = await gatherForBrand(emptyBrand);
    expect(result.mentions).toEqual([]);
  });
});
