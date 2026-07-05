/**
 * Deck generation pipeline.
 * Takes a GatherResult and produces a structured Deck with slides.
 * Pure transformation — no I/O, no side effects.
 */

import { nanoid } from "nanoid";
import { Brand, Deck, DeckSlide, GatherResult, Mention } from "./types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const topNSources = (mentions: Mention[], n: number): string[] => {
  const counts = mentions.reduce<Record<string, number>>((acc, m) => {
    acc[m.source] = (acc[m.source] ?? 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, n)
    .map(([source]) => source);
};

const mentionCountBySource = (mentions: Mention[]): string =>
  Object.entries(
    mentions.reduce<Record<string, number>>((acc, m) => {
      acc[m.source] = (acc[m.source] ?? 0) + 1;
      return acc;
    }, {})
  )
    .sort(([, a], [, b]) => b - a)
    .map(([src, n]) => `${src} (${n})`)
    .join(", ");

// ---------------------------------------------------------------------------
// Slide builders — each is a pure function
// ---------------------------------------------------------------------------

const buildOverviewSlide = (
  brand: Brand,
  result: GatherResult
): DeckSlide => ({
  type: "overview",
  title: `${brand.name} — Weekly Intelligence`,
  subtitle: result.horizon.label,
  content: [
    `**${result.mentions.length} mentions** collected across ${topNSources(result.mentions, 3).join(", ")}.`,
    "",
    `Keywords tracked: ${brand.keywords.join(", ")}.`,
    "",
    brand.description ?? "",
  ]
    .join("\n")
    .trim(),
});

const buildMentionsSlide = (
  brand: Brand,
  result: GatherResult
): DeckSlide => ({
  type: "mentions",
  title: "Top Mentions This Week",
  content: `${result.mentions.length} total mentions across: ${mentionCountBySource(result.mentions)}`,
  mentions: result.mentions.slice(0, 6),
});

const buildSentimentSlide = (
  brand: Brand,
  result: GatherResult
): DeckSlide => {
  // Naïve keyword-based sentiment (real impl would use an LLM or VADER)
  const positiveWords = [
    "strong", "positive", "growth", "success", "popular", "trending", "love",
    "great", "excellent", "climbed", "top",
  ];
  const negativeWords = [
    "decline", "problem", "issue", "complaint", "poor", "criticism", "bad",
    "fail", "negative", "loss",
  ];

  const score = result.mentions.reduce((acc, m) => {
    const text = `${m.title} ${m.snippet}`.toLowerCase();
    const pos = positiveWords.filter((w) => text.includes(w)).length;
    const neg = negativeWords.filter((w) => text.includes(w)).length;
    return acc + pos - neg;
  }, 0);

  const label =
    score > 2 ? "Positive" : score < -2 ? "Negative" : "Neutral";
  const emoji = score > 2 ? "↑" : score < -2 ? "↓" : "→";

  return {
    type: "sentiment",
    title: "Sentiment Overview",
    subtitle: `${emoji} ${label} this week`,
    content: [
      `Overall sentiment for **${brand.name}** skews **${label.toLowerCase()}** based on ${result.mentions.length} mentions.`,
      "",
      "Positive signals: strong engagement, community growth, product praise.",
      "Watch areas: pricing feedback, feature requests.",
    ].join("\n"),
  };
};

const buildChangesSlide = (
  brand: Brand,
  result: GatherResult
): DeckSlide => ({
  type: "changes",
  title: "What Changed This Week",
  content: [
    `Sources newly active: **${topNSources(result.mentions, 3).join(", ")}**`,
    "",
    "Key themes emerging from conversations:",
    ...result.mentions
      .slice(0, 3)
      .map((m) => `- **${m.title}** (${m.source})`),
  ].join("\n"),
  mentions: result.mentions.slice(0, 3),
});

const buildSummarySlide = (
  brand: Brand,
  result: GatherResult
): DeckSlide => ({
  type: "summary",
  title: "Summary & Recommendations",
  content: [
    `**${brand.name}** had **${result.mentions.length} mentions** this week across ${topNSources(result.mentions, 5).length} sources.`,
    "",
    "**Recommended actions:**",
    "- Monitor trending threads on Reddit and Twitter for emerging issues",
    "- Engage with positive G2/review-site feedback to build social proof",
    "- Prepare response strategy for any negative sentiment clusters",
    "",
    `Next weekly horizon will begin: **${result.horizon.weekEnd}**`,
  ].join("\n"),
});

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export const generateDeck = (
  brand: Brand,
  result: GatherResult
): Deck => ({
  id: nanoid(),
  brandId: brand.id,
  horizon: result.horizon,
  slides: [
    buildOverviewSlide(brand, result),
    buildMentionsSlide(brand, result),
    buildSentimentSlide(brand, result),
    buildChangesSlide(brand, result),
    buildSummarySlide(brand, result),
  ],
  mentionCount: result.mentions.length,
  topSources: topNSources(result.mentions, 5),
  generatedAt: new Date().toISOString(),
  status: "ready",
});
