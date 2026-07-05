/**
 * Deck generator tests — exercise the pure transformation pipeline.
 * No I/O — all deterministic pure function tests.
 */

import { describe, it, expect } from "vitest";
import { generateDeck } from "@/lib/deck-generator";
import { Brand, GatherResult, Mention, SCHEMA_VERSION } from "@/lib/types";
import { horizonForDate } from "@/lib/time";

const testBrand: Brand = {
  id: "test_brand_deck_gen",
  name: "Acme Corp",
  slug: "acme-corp",
  description: "Test brand for deck generation",
  color: "#6366f1",
  keywords: ["Acme", "ACME Corp"],
  createdAt: new Date().toISOString(),
  schemaVersion: SCHEMA_VERSION,
};

// June 16 is a Tuesday → Monday of that week is June 15
const testHorizon = horizonForDate(new Date("2026-06-16T00:00:00Z"));

const makeMention = (
  title: string,
  sentiment: Mention["sentiment"],
  source: string,
  sourceType: Mention["sourceType"]
): Mention => ({
  title,
  url: `https://${source}/${title.toLowerCase().replace(/\s+/g, "-")}`,
  snippet: `Details about ${title}`,
  source,
  sourceType,
  sentiment,
  publishedAt: "2026-06-17T10:00:00Z",
  schemaVersion: SCHEMA_VERSION,
});

const testMentions: Mention[] = [
  makeMention("Acme launches new feature", "positive", "techcrunch.com", "news"),
  makeMention("Acme community loves the update", "positive", "reddit.com", "forum"),
  makeMention("Acme pricing complaints surface", "negative", "twitter.com", "social"),
  makeMention("Acme review roundup", "mixed", "g2.com", "review"),
  makeMention("Acme developer blog post", "neutral", "dev.to", "blog"),
  makeMention("Acme product walkthrough video", "positive", "youtube.com", "video"),
];

const testResult: GatherResult = {
  brandId: testBrand.id,
  horizon: testHorizon,
  mentions: testMentions,
  gatheredAt: new Date().toISOString(),
};

describe("generateDeck — structure", () => {
  it("returns a Deck with correct brandId and horizon", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.brandId).toBe(testBrand.id);
    // testHorizon is computed from June 16 (Tuesday) → Monday = June 15
    expect(deck.horizon.weekStart).toBe(testHorizon.weekStart);
    expect(deck.horizon.weekEnd).toBe(testHorizon.weekEnd);
    expect(deck.schemaVersion).toBe(SCHEMA_VERSION);
  });

  it("generates exactly 5 slides", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.slides).toHaveLength(5);
  });

  it("slides have the correct types in order", () => {
    const deck = generateDeck(testBrand, testResult);
    const types = deck.slides.map((s) => s.type);
    expect(types).toEqual(["overview", "mentions", "sentiment", "changes", "summary"]);
  });

  it("mentionCount equals the number of input mentions", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.mentionCount).toBe(testMentions.length);
  });

  it("topSources are computed correctly", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.topSources.length).toBeGreaterThan(0);
    // Each mention has a unique source, so top sources should be all of them (limited to 5)
    expect(deck.topSources.length).toBeLessThanOrEqual(5);
  });

  it("status is 'ready'", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.status).toBe("ready");
  });

  it("generatedAt is a valid ISO string", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(() => new Date(deck.generatedAt)).not.toThrow();
    expect(new Date(deck.generatedAt).getTime()).not.toBeNaN();
  });
});

describe("generateDeck — sentiment breakdown", () => {
  it("includes a sentimentSummary covering all 4 categories", () => {
    const deck = generateDeck(testBrand, testResult);
    expect(deck.sentimentSummary).toBeDefined();
    expect(typeof deck.sentimentSummary!.positive).toBe("number");
    expect(typeof deck.sentimentSummary!.negative).toBe("number");
    expect(typeof deck.sentimentSummary!.neutral).toBe("number");
    expect(typeof deck.sentimentSummary!.mixed).toBe("number");
  });

  it("sentiment counts sum to total mention count", () => {
    const deck = generateDeck(testBrand, testResult);
    const s = deck.sentimentSummary!;
    expect(s.positive + s.negative + s.neutral + s.mixed).toBe(testMentions.length);
  });

  it("correctly counts each sentiment", () => {
    const deck = generateDeck(testBrand, testResult);
    const s = deck.sentimentSummary!;
    expect(s.positive).toBe(3);
    expect(s.negative).toBe(1);
    expect(s.neutral).toBe(1);
    expect(s.mixed).toBe(1);
  });

  it("sentiment slide contains a sentimentBreakdown", () => {
    const deck = generateDeck(testBrand, testResult);
    const sentimentSlide = deck.slides.find((s) => s.type === "sentiment");
    expect(sentimentSlide?.sentimentBreakdown).toBeDefined();
  });
});

describe("generateDeck — slide content", () => {
  it("overview slide title and subtitle contain the brand name and horizon", () => {
    const deck = generateDeck(testBrand, testResult);
    const overview = deck.slides.find((s) => s.type === "overview")!;
    // The brand name appears in the title, not the content body
    expect(overview.title).toContain("Acme Corp");
    expect(overview.subtitle).toBe(testHorizon.label);
    // The content should reference the mention count
    expect(overview.content).toContain(String(testMentions.length));
  });

  it("mentions slide includes up to 6 mentions", () => {
    const deck = generateDeck(testBrand, testResult);
    const mentionsSlide = deck.slides.find((s) => s.type === "mentions")!;
    expect(mentionsSlide.mentions).toBeDefined();
    expect(mentionsSlide.mentions!.length).toBeLessThanOrEqual(6);
  });

  it("changes slide includes mentions", () => {
    const deck = generateDeck(testBrand, testResult);
    const changesSlide = deck.slides.find((s) => s.type === "changes")!;
    expect(changesSlide.mentions).toBeDefined();
    expect(changesSlide.mentions!.length).toBeGreaterThan(0);
  });

  it("summary slide content includes mention count", () => {
    const deck = generateDeck(testBrand, testResult);
    const summarySlide = deck.slides.find((s) => s.type === "summary")!;
    expect(summarySlide.content).toContain(String(testMentions.length));
  });
});

describe("generateDeck — edge cases", () => {
  it("handles zero mentions without throwing", () => {
    const emptyResult: GatherResult = { ...testResult, mentions: [] };
    const deck = generateDeck(testBrand, emptyResult);
    expect(deck.mentionCount).toBe(0);
    expect(deck.slides).toHaveLength(5);
  });

  it("is a pure function — same input produces same-shape output", () => {
    const deck1 = generateDeck(testBrand, testResult);
    const deck2 = generateDeck(testBrand, testResult);
    // IDs will differ (nanoid) but structure should be identical
    expect(deck1.slides.map((s) => s.type)).toEqual(deck2.slides.map((s) => s.type));
    expect(deck1.mentionCount).toBe(deck2.mentionCount);
    expect(deck1.sentimentSummary).toEqual(deck2.sentimentSummary);
  });
});
