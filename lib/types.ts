// Core domain types for Brand Intelligence Deck

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color: string;       // hex color for UI accent
  keywords: string[];  // search terms to track
  createdAt: string;   // ISO 8601
}

export interface TimeHorizon {
  weekStart: string;   // ISO 8601 date (Monday)
  weekEnd: string;     // ISO 8601 date (Sunday)
  label: string;       // e.g. "Jun 30 – Jul 6, 2026"
}

export interface Mention {
  title: string;
  url: string;
  snippet: string;
  source: string;      // domain name
  publishedAt?: string;
}

export interface DeckSlide {
  title: string;
  subtitle?: string;
  content: string;     // markdown or plain text
  mentions?: Mention[];
  type: "overview" | "sentiment" | "mentions" | "changes" | "summary";
}

export interface Deck {
  id: string;
  brandId: string;
  horizon: TimeHorizon;
  slides: DeckSlide[];
  mentionCount: number;
  topSources: string[];
  generatedAt: string; // ISO 8601
  status: "draft" | "ready";
}

export interface GatherResult {
  brandId: string;
  horizon: TimeHorizon;
  mentions: Mention[];
  gatheredAt: string;
}
