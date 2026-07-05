/**
 * DB integration tests — exercise read/write against the real database.
 * Uses unique IDs to avoid collisions with seeded data.
 */

import { describe, it, expect, afterAll } from "vitest";
import { readBrands, getBrand, upsertBrand, deleteBrand, upsertDeck, getDeck, getDecksByBrand } from "@/lib/store";
import { Brand, Deck, SCHEMA_VERSION } from "@/lib/types";
import { horizonForDate } from "@/lib/time";

const TEST_BRAND_ID = `test_brand_${Date.now()}`;
const TEST_DECK_ID = `test_deck_${Date.now()}`;

const testBrand: Brand = {
  id: TEST_BRAND_ID,
  name: "Test Brand",
  slug: "test-brand",
  description: "A test brand for integration tests",
  color: "#ff0000",
  keywords: ["test", "testing"],
  createdAt: new Date().toISOString(),
  schemaVersion: SCHEMA_VERSION,
};

const testHorizon = horizonForDate(new Date("2026-01-06T00:00:00Z"));

const testDeck: Deck = {
  id: TEST_DECK_ID,
  brandId: TEST_BRAND_ID,
  horizon: testHorizon,
  slides: [
    {
      type: "overview",
      title: "Test Overview",
      content: "Test content",
      schemaVersion: SCHEMA_VERSION,
    },
  ],
  mentionCount: 5,
  topSources: ["test.com", "example.com"],
  sentimentSummary: { positive: 3, negative: 1, neutral: 1, mixed: 0 },
  generatedAt: new Date().toISOString(),
  status: "ready",
  schemaVersion: SCHEMA_VERSION,
};

describe("DB — Brand CRUD", () => {
  afterAll(async () => {
    // Cleanup: delete test data (cascade deletes decks too)
    await deleteBrand(TEST_BRAND_ID);
  });

  it("inserts a brand and retrieves it by id", async () => {
    await upsertBrand(testBrand);
    const fetched = await getBrand(TEST_BRAND_ID);
    expect(fetched).toBeDefined();
    expect(fetched!.id).toBe(TEST_BRAND_ID);
    expect(fetched!.name).toBe("Test Brand");
    expect(fetched!.keywords).toEqual(["test", "testing"]);
    expect(fetched!.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it("returns undefined for a non-existent brand id", async () => {
    const result = await getBrand("does_not_exist_xyz");
    expect(result).toBeUndefined();
  });

  it("readBrands includes the inserted brand", async () => {
    const brands = await readBrands();
    const found = brands.find((b) => b.id === TEST_BRAND_ID);
    expect(found).toBeDefined();
    expect(found!.slug).toBe("test-brand");
  });

  it("upserts brand (update existing)", async () => {
    const updated = { ...testBrand, name: "Test Brand Updated", color: "#00ff00" };
    await upsertBrand(updated);
    const fetched = await getBrand(TEST_BRAND_ID);
    expect(fetched!.name).toBe("Test Brand Updated");
    expect(fetched!.color).toBe("#00ff00");
  });

  it("deletes a brand and confirms it is gone", async () => {
    // Create a separate brand to delete
    const tempId = `temp_brand_${Date.now()}`;
    const tempBrand: Brand = { ...testBrand, id: tempId, slug: "temp-brand" };
    await upsertBrand(tempBrand);
    const deleted = await deleteBrand(tempId);
    expect(deleted).toBe(true);
    const fetched = await getBrand(tempId);
    expect(fetched).toBeUndefined();
  });
});

describe("DB — Deck CRUD", () => {
  it("inserts a deck and retrieves it by id", async () => {
    // Ensure the test brand exists first
    const existing = await getBrand(TEST_BRAND_ID);
    if (!existing) await upsertBrand(testBrand);

    await upsertDeck(testDeck);
    const fetched = await getDeck(TEST_DECK_ID);
    expect(fetched).toBeDefined();
    expect(fetched!.id).toBe(TEST_DECK_ID);
    expect(fetched!.brandId).toBe(TEST_BRAND_ID);
    expect(fetched!.mentionCount).toBe(5);
    expect(fetched!.slides).toHaveLength(1);
    expect(fetched!.slides[0].type).toBe("overview");
    expect(fetched!.sentimentSummary?.positive).toBe(3);
    expect(fetched!.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it("returns undefined for a non-existent deck id", async () => {
    const result = await getDeck("does_not_exist_deck");
    expect(result).toBeUndefined();
  });

  it("getDecksByBrand returns decks sorted newest-first", async () => {
    const existing = await getBrand(TEST_BRAND_ID);
    if (!existing) await upsertBrand(testBrand);

    const decks = await getDecksByBrand(TEST_BRAND_ID);
    expect(decks.length).toBeGreaterThan(0);
    // Verify sorted newest-first
    for (let i = 1; i < decks.length; i++) {
      const prev = new Date(decks[i - 1].horizon.weekStart).getTime();
      const curr = new Date(decks[i].horizon.weekStart).getTime();
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });

  it("upserts deck (update existing)", async () => {
    const updated = { ...testDeck, mentionCount: 99, status: "draft" as const };
    await upsertDeck(updated);
    const fetched = await getDeck(TEST_DECK_ID);
    expect(fetched!.mentionCount).toBe(99);
    expect(fetched!.status).toBe("draft");
  });
});
