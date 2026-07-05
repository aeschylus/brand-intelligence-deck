/**
 * Deck generation pipeline.
 * Takes a GatherResult and produces a structured Deck with slides.
 * Pure transformation — no I/O, no side effects.
 */

import { nanoid } from "nanoid";
import {
  Brand, Deck, DeckSlide, GatherResult, Mention,
  Sentiment, SCHEMA_VERSION,
} from "./types";

// ---------------------------------------------------------------------------
// Helpers — all pure functions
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

const sentimentBreakdown = (mentions: Mention[]): Record<Sentiment, number> => {
  const counts: Record<Sentiment, number> = { positive: 0, negative: 0, neutral: 0, mixed: 0 };
  for (const m of mentions) {
    counts[m.sentiment] = (counts[m.sentiment] ?? 0) + 1;
  }
  return counts;
};

const overallSentiment = (breakdown: Record<Sentiment, number>): Sentiment => {
  const { positive, negative, neutral, mixed } = breakdown;
  const total = positive + negative + neutral + mixed;
  if (total === 0) return "neutral";
  const posRatio = (positive + mixed * 0.5) / total;
  const negRatio = (negative + mixed * 0.5) / total;
  if (posRatio > 0.6) return "positive";
  if (negRatio > 0.6) return "negative";
  if (positive > 0 && negative > 0) return "mixed";
  return "neutral";
};

const sentimentIcon = (s: Sentiment): string => {
  const icons: Record<Sentiment, string> = {
    positive: "↑",
    negative: "↓",
    neutral: "→",
    mixed: "↕",
  };
  return icons[s];
};

// ---------------------------------------------------------------------------
// Slide builders — each is a pure function
// ---------------------------------------------------------------------------

const buildOverviewSlide = (brand: Brand, result: GatherResult): DeckSlide => ({
  type: "overview",
  title: `${brand.name} — Weekly Intelligence`,
  subtitle: result.horizon.label,
  content: [
    `**${result.mentions.length} mentions** collected across ${topNSources(result.mentions, 3).join(", ")}.`,
    "",
    `Keywords tracked: ${brand.keywords.join(", ")}.`,
    "",
    brand.description
      ? `About: ${brand.description}`
      : `Tracking online conversations about ${brand.name}.`,
  ]
    .join("\n")
    .trim(),
  schemaVersion: SCHEMA_VERSION,
});

const buildMentionsSlide = (brand: Brand, result: GatherResult): DeckSlide => ({
  type: "mentions",
  title: "Top Mentions This Week",
  subtitle: `${result.mentions.length} total across ${topNSources(result.mentions, 5).length} sources`,
  content: `Distribution by source: ${mentionCountBySource(result.mentions)}`,
  mentions: result.mentions.slice(0, 6),
  schemaVersion: SCHEMA_VERSION,
});

const buildSentimentSlide = (brand: Brand, result: GatherResult): DeckSlide => {
  const breakdown = sentimentBreakdown(result.mentions);
  const overall = overallSentiment(breakdown);
  const icon = sentimentIcon(overall);
  const total = result.mentions.length;
  const pct = (n: number) => total > 0 ? `${Math.round((n / total) * 100)}%` : "0%";

  return {
    type: "sentiment",
    title: "Sentiment Overview",
    subtitle: `${icon} ${overall.charAt(0).toUpperCase() + overall.slice(1)} this week`,
    content: [
      `Overall sentiment for **${brand.name}** skews **${overall}** based on ${total} mentions.`,
      "",
      `Positive: ${breakdown.positive} mentions (${pct(breakdown.positive)})`,
      `Negative: ${breakdown.negative} mentions (${pct(breakdown.negative)})`,
      `Neutral: ${breakdown.neutral} mentions (${pct(breakdown.neutral)})`,
      `Mixed: ${breakdown.mixed} mentions (${pct(breakdown.mixed)})`,
      "",
      overall === "positive"
        ? "Strong positive signals: community engagement and product satisfaction dominate."
        : overall === "negative"
        ? "Watch areas: negative sentiment is elevated — investigate complaints and recurring issues."
        : "Balanced conversation: mix of praise and constructive criticism.",
    ].join("\n"),
    sentimentBreakdown: breakdown,
    schemaVersion: SCHEMA_VERSION,
  };
};

const buildChangesSlide = (brand: Brand, result: GatherResult): DeckSlide => {
  const topSrcs = topNSources(result.mentions, 3);
  const topMentions = result.mentions.slice(0, 4);
  return {
    type: "changes",
    title: "What Changed This Week",
    subtitle: "Key themes and emerging conversations",
    content: [
      `Most active sources: **${topSrcs.join(", ")}**`,
      "",
      "Key themes from conversations this week:",
      ...topMentions.map((m) => `- **${m.title}** (${m.source})`),
    ].join("\n"),
    mentions: topMentions,
    schemaVersion: SCHEMA_VERSION,
  };
};

const buildSummarySlide = (brand: Brand, result: GatherResult): DeckSlide => {
  const breakdown = sentimentBreakdown(result.mentions);
  const overall = overallSentiment(breakdown);
  return {
    type: "summary",
    title: "Summary & Recommendations",
    content: [
      `**${brand.name}** had **${result.mentions.length} mentions** this week across ${topNSources(result.mentions, 5).length} sources.`,
      "",
      `Overall sentiment: **${overall}**`,
      "",
      "**Recommended actions:**",
      "- Monitor trending threads on Reddit and social media for emerging issues",
      "- Engage with positive review-site feedback to build social proof",
      overall === "negative" || overall === "mixed"
        ? "- Prepare response strategy for negative sentiment clusters"
        : "- Amplify positive coverage through owned channels",
      "",
      `Next weekly horizon will begin: **${result.horizon.weekEnd}**`,
    ].join("\n"),
    schemaVersion: SCHEMA_VERSION,
  };
};

// ---------------------------------------------------------------------------
// Main generator
// ---------------------------------------------------------------------------

export const generateDeck = (brand: Brand, result: GatherResult): Deck => {
  const breakdown = sentimentBreakdown(result.mentions);
  return {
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
    sentimentSummary: breakdown,
    generatedAt: new Date().toISOString(),
    status: "ready",
    schemaVersion: SCHEMA_VERSION,
  };
};
