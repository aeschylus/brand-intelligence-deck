/**
 * PostgreSQL-backed store for brands, decks, and mentions.
 * All reads return immutable value objects. Writes return the persisted entity.
 * I/O is isolated here; the rest of the app stays side-effect-free.
 */

import { sql } from "./db";
import { Brand, Deck, DeckSlide, Mention, SCHEMA_VERSION } from "./types";

// ---------------------------------------------------------------------------
// Row → domain mappers (pure functions)
// ---------------------------------------------------------------------------

type BrandRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  keywords: string[];
  created_at: Date | string;
  schema_version: number;
};

type DeckRow = {
  id: string;
  brand_id: string;
  week_start: Date | string;
  week_end: Date | string;
  horizon_label: string;
  slides: DeckSlide[] | string;
  mention_count: number;
  top_sources: string[];
  sentiment_summary: Record<string, number> | string | null;
  generated_at: Date | string;
  status: "draft" | "ready";
  schema_version: number;
};

const toISO = (d: Date | string): string =>
  d instanceof Date ? d.toISOString() : new Date(d).toISOString();

const rowToBrand = (row: BrandRow): Brand => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  description: row.description ?? undefined,
  color: row.color,
  keywords: row.keywords,
  createdAt: toISO(row.created_at),
  schemaVersion: row.schema_version,
});

const rowToDeck = (row: DeckRow): Deck => ({
  id: row.id,
  brandId: row.brand_id,
  horizon: {
    weekStart: toISO(row.week_start).slice(0, 10),
    weekEnd: toISO(row.week_end).slice(0, 10),
    label: row.horizon_label,
  },
  slides: typeof row.slides === "string" ? JSON.parse(row.slides) : row.slides,
  mentionCount: row.mention_count,
  topSources: row.top_sources,
  sentimentSummary:
    row.sentiment_summary == null
      ? undefined
      : typeof row.sentiment_summary === "string"
      ? JSON.parse(row.sentiment_summary)
      : row.sentiment_summary,
  generatedAt: toISO(row.generated_at),
  status: row.status,
  schemaVersion: row.schema_version,
});

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

export const readBrands = async (): Promise<Brand[]> => {
  const rows = await sql<BrandRow>`
    SELECT * FROM brands ORDER BY created_at ASC
  `;
  return rows.map(rowToBrand);
};

export const getBrand = async (id: string): Promise<Brand | undefined> => {
  const rows = await sql<BrandRow>`
    SELECT * FROM brands WHERE id = ${id} LIMIT 1
  `;
  return rows.length > 0 ? rowToBrand(rows[0]) : undefined;
};

export const upsertBrand = async (brand: Brand): Promise<Brand> => {
  await sql`
    INSERT INTO brands (id, name, slug, description, color, keywords, created_at, schema_version)
    VALUES (
      ${brand.id}, ${brand.name}, ${brand.slug},
      ${brand.description ?? null}, ${brand.color},
      ${brand.keywords}, ${brand.createdAt}, ${SCHEMA_VERSION}
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      slug = EXCLUDED.slug,
      description = EXCLUDED.description,
      color = EXCLUDED.color,
      keywords = EXCLUDED.keywords,
      schema_version = EXCLUDED.schema_version
  `;
  return brand;
};

export const deleteBrand = async (id: string): Promise<boolean> => {
  const rows = await sql<{ count: string }>`
    WITH deleted AS (DELETE FROM brands WHERE id = ${id} RETURNING id)
    SELECT COUNT(*) as count FROM deleted
  `;
  return parseInt(rows[0]?.count ?? "0", 10) > 0;
};

// ---------------------------------------------------------------------------
// Decks
// ---------------------------------------------------------------------------

export const readDecks = async (): Promise<Deck[]> => {
  const rows = await sql<DeckRow>`
    SELECT * FROM decks ORDER BY week_start DESC
  `;
  return rows.map(rowToDeck);
};

export const getDeck = async (id: string): Promise<Deck | undefined> => {
  const rows = await sql<DeckRow>`
    SELECT * FROM decks WHERE id = ${id} LIMIT 1
  `;
  return rows.length > 0 ? rowToDeck(rows[0]) : undefined;
};

export const getDecksByBrand = async (brandId: string): Promise<Deck[]> => {
  const rows = await sql<DeckRow>`
    SELECT * FROM decks WHERE brand_id = ${brandId} ORDER BY week_start DESC
  `;
  return rows.map(rowToDeck);
};

export const upsertDeck = async (deck: Deck): Promise<Deck> => {
  const sentimentSummary = deck.sentimentSummary
    ? JSON.stringify(deck.sentimentSummary)
    : null;
  await sql`
    INSERT INTO decks (
      id, brand_id, week_start, week_end, horizon_label,
      slides, mention_count, top_sources, sentiment_summary,
      generated_at, status, schema_version
    )
    VALUES (
      ${deck.id}, ${deck.brandId},
      ${deck.horizon.weekStart}, ${deck.horizon.weekEnd}, ${deck.horizon.label},
      ${JSON.stringify(deck.slides)},
      ${deck.mentionCount}, ${deck.topSources},
      ${sentimentSummary},
      ${deck.generatedAt}, ${deck.status}, ${SCHEMA_VERSION}
    )
    ON CONFLICT (id) DO UPDATE SET
      slides = EXCLUDED.slides,
      mention_count = EXCLUDED.mention_count,
      top_sources = EXCLUDED.top_sources,
      sentiment_summary = EXCLUDED.sentiment_summary,
      status = EXCLUDED.status,
      schema_version = EXCLUDED.schema_version
  `;
  return deck;
};

// ---------------------------------------------------------------------------
// Mentions (for sample data seeding and future live gathering)
// ---------------------------------------------------------------------------

type MentionRow = {
  id: number;
  brand_id: string;
  deck_id: string;
  title: string;
  url: string;
  snippet: string;
  source: string;
  source_type: string;
  sentiment: string;
  published_at: Date | string | null;
  week_start: Date | string;
  schema_version: number;
};

export const upsertMentions = async (
  mentions: Omit<Mention, "id">[],
  brandId: string,
  deckId: string,
  weekStart: string
): Promise<void> => {
  for (const m of mentions) {
    await sql`
      INSERT INTO mentions (
        brand_id, deck_id, title, url, snippet, source,
        source_type, sentiment, published_at, week_start, schema_version
      )
      VALUES (
        ${brandId}, ${deckId}, ${m.title}, ${m.url}, ${m.snippet},
        ${m.source}, ${m.sourceType}, ${m.sentiment},
        ${m.publishedAt ?? null}, ${weekStart}, ${SCHEMA_VERSION}
      )
      ON CONFLICT DO NOTHING
    `;
  }
};

export const getMentionsByDeck = async (deckId: string): Promise<Mention[]> => {
  const rows = await sql<MentionRow>`
    SELECT * FROM mentions WHERE deck_id = ${deckId}
    ORDER BY published_at DESC NULLS LAST
  `;
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    url: r.url,
    snippet: r.snippet,
    source: r.source,
    sourceType: r.source_type as Mention["sourceType"],
    sentiment: r.sentiment as Mention["sentiment"],
    publishedAt: r.published_at ? toISO(r.published_at) : undefined,
    schemaVersion: r.schema_version,
  }));
};
