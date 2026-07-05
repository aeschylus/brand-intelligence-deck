/**
 * Social listening / search aggregation pipeline.
 * Designed for swappable data sources — add a new adapter and register it below.
 * The pipeline itself stays pure: adapters handle I/O, the pipeline composes results.
 */

import { Brand, GatherResult, Mention, TimeHorizon } from "./types";
import { currentWeekHorizon } from "./time";

// ---------------------------------------------------------------------------
// Adapter interface
// ---------------------------------------------------------------------------

export interface SearchAdapter {
  name: string;
  search: (query: string, horizon: TimeHorizon) => Promise<Mention[]>;
}

// ---------------------------------------------------------------------------
// Stub adapter — produces realistic-looking placeholder data
// ---------------------------------------------------------------------------

const stubAdapter: SearchAdapter = {
  name: "stub",
  search: async (query: string, horizon: TimeHorizon): Promise<Mention[]> => {
    // Deterministic stub data based on query string so UI looks non-trivial
    const seed = query.toLowerCase().replace(/\s+/g, "-");
    return [
      {
        title: `${query} sees strong engagement on social platforms`,
        url: `https://techcrunch.com/2026/07/${seed}-engagement`,
        snippet: `Users across multiple platforms have been actively discussing ${query} this week, with positive sentiment dominating the conversation.`,
        source: "techcrunch.com",
        publishedAt: horizon.weekStart,
      },
      {
        title: `Analysis: What is ${query}'s community saying?`,
        url: `https://reddit.com/r/technology/comments/${seed}`,
        snippet: `A deep-dive thread on Reddit explores user opinions about ${query}, covering recent product updates and community feedback.`,
        source: "reddit.com",
        publishedAt: horizon.weekStart,
      },
      {
        title: `${query} trends on Twitter after latest announcement`,
        url: `https://twitter.com/search?q=${encodeURIComponent(query)}`,
        snippet: `The hashtag #${seed} trended for 6 hours following a product announcement, accumulating over 12,000 posts.`,
        source: "twitter.com",
        publishedAt: horizon.weekEnd,
      },
      {
        title: `Industry report: ${query} market position Q3 2026`,
        url: `https://forbes.com/sites/tech/${seed}-q3-2026`,
        snippet: `Forbes covers the competitive landscape and highlights how ${query} is positioning itself ahead of Q4.`,
        source: "forbes.com",
        publishedAt: horizon.weekEnd,
      },
      {
        title: `${query} review roundup — what users are saying`,
        url: `https://g2.com/products/${seed}/reviews`,
        snippet: `G2 aggregated 47 new reviews this week. Average rating climbed to 4.3/5. Common praise: ease of use. Common criticism: pricing.`,
        source: "g2.com",
        publishedAt: horizon.weekStart,
      },
    ];
  },
};

// ---------------------------------------------------------------------------
// Bing Web Search adapter (requires BING_API_KEY env var)
// ---------------------------------------------------------------------------

const bingAdapter: SearchAdapter = {
  name: "bing",
  search: async (query: string, _horizon: TimeHorizon): Promise<Mention[]> => {
    const apiKey = process.env.BING_API_KEY;
    if (!apiKey) throw new Error("BING_API_KEY not set");

    const url = new URL("https://api.bing.microsoft.com/v7.0/news/search");
    url.searchParams.set("q", query);
    url.searchParams.set("count", "10");
    url.searchParams.set("freshness", "Week");

    const res = await fetch(url.toString(), {
      headers: { "Ocp-Apim-Subscription-Key": apiKey },
    });
    if (!res.ok) throw new Error(`Bing API error: ${res.status}`);
    const data = await res.json();

    return (data.value ?? []).map(
      (item: {
        name: string;
        url: string;
        description: string;
        provider?: Array<{ name: string }>;
        datePublished?: string;
      }) => ({
        title: item.name,
        url: item.url,
        snippet: item.description,
        source: item.provider?.[0]?.name ?? new URL(item.url).hostname,
        publishedAt: item.datePublished,
      })
    );
  },
};

// ---------------------------------------------------------------------------
// Adapter registry — swap the active adapter by changing SEARCH_ADAPTER env var
// ---------------------------------------------------------------------------

const ADAPTERS: Record<string, SearchAdapter> = {
  stub: stubAdapter,
  bing: bingAdapter,
};

const getAdapter = (): SearchAdapter => {
  const name = process.env.SEARCH_ADAPTER ?? "stub";
  return ADAPTERS[name] ?? stubAdapter;
};

// ---------------------------------------------------------------------------
// Pipeline
// ---------------------------------------------------------------------------

export const gatherForBrand = async (
  brand: Brand,
  horizon?: TimeHorizon
): Promise<GatherResult> => {
  const h = horizon ?? currentWeekHorizon();
  const adapter = getAdapter();

  // Run searches for all brand keywords concurrently
  const mentionLists = await Promise.all(
    brand.keywords.map((kw) => adapter.search(kw, h).catch(() => [] as Mention[]))
  );

  // Flatten, deduplicate by URL, sort by publishedAt desc
  const seen = new Set<string>();
  const mentions = mentionLists
    .flat()
    .filter((m) => {
      if (seen.has(m.url)) return false;
      seen.add(m.url);
      return true;
    })
    .sort((a, b) => {
      const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tb - ta;
    });

  return {
    brandId: brand.id,
    horizon: h,
    mentions,
    gatheredAt: new Date().toISOString(),
  };
};
