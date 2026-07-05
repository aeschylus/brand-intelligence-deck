// Core domain types for Brand Intelligence Deck
// Schema version: 2

export const SCHEMA_VERSION = 2;

// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

export type Sentiment = "positive" | "negative" | "neutral" | "mixed";

export type SourceType = "news" | "social" | "forum" | "blog" | "review" | "video";

export type ChangeType =
  | "volume_spike"
  | "volume_drop"
  | "sentiment_shift_positive"
  | "sentiment_shift_negative"
  | "new_topic"
  | "recurring_theme"
  | "new_source";

// ---------------------------------------------------------------------------
// Core entities
// ---------------------------------------------------------------------------

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color: string;       // hex color for UI accent
  keywords: string[];  // search terms to track
  createdAt: string;   // ISO 8601
  schemaVersion: number;
}

export interface TimeHorizon {
  weekStart: string;   // ISO 8601 date (Monday)
  weekEnd: string;     // ISO 8601 date (Sunday)
  label: string;       // e.g. "Jun 30 – Jul 6, 2026"
}

export interface Mention {
  id?: number;
  title: string;
  url: string;
  snippet: string;
  source: string;      // domain name
  sourceType: SourceType;
  sentiment: Sentiment;
  publishedAt?: string;
  schemaVersion?: number;
}

export interface WeeklyChange {
  type: ChangeType;
  description: string;
  magnitude?: number;  // % change for volume changes
}

export interface DeckSlide {
  title: string;
  subtitle?: string;
  content: string;     // markdown or plain text
  mentions?: Mention[];
  changes?: WeeklyChange[];
  sentimentBreakdown?: Record<Sentiment, number>;
  type: "overview" | "sentiment" | "mentions" | "changes" | "summary";
  schemaVersion?: number;
}

export interface Deck {
  id: string;
  brandId: string;
  horizon: TimeHorizon;
  slides: DeckSlide[];
  mentionCount: number;
  topSources: string[];
  sentimentSummary?: Record<Sentiment, number>;
  generatedAt: string; // ISO 8601
  status: "draft" | "ready";
  schemaVersion: number;
}

export interface GatherResult {
  brandId: string;
  horizon: TimeHorizon;
  mentions: Mention[];
  gatheredAt: string;
}
