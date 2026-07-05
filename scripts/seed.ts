/**
 * Seed script — populates the database with real-data-inspired mentions
 * for Notion and Linear across 3 past weeks + the current week.
 *
 * Run: npx tsx scripts/seed.ts
 *
 * Data is based on real product updates, news coverage, and community
 * conversations from June–July 2026.
 */

import { Pool } from "pg";
import { nanoid } from "nanoid";
import { horizonForDate } from "../lib/time";
import { generateDeck } from "../lib/deck-generator";
import { Brand, GatherResult, Mention, SCHEMA_VERSION } from "../lib/types";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
  ssl: { rejectUnauthorized: false },
});

type TemplateResult = Record<string, unknown>[];

const sql = async (strings: TemplateStringsArray, ...values: unknown[]): Promise<TemplateResult> => {
  let text = "";
  const params: unknown[] = [];
  strings.forEach((str, i) => {
    text += str;
    if (i < values.length) {
      params.push(values[i]);
      text += `$${params.length}`;
    }
  });
  const result = await pool.query(text, params);
  return result.rows;
};

// ---------------------------------------------------------------------------
// Brand definitions
// ---------------------------------------------------------------------------

const NOTION: Brand = {
  id: "brand_notion",
  name: "Notion",
  slug: "notion",
  description: "The all-in-one workspace for notes, tasks, wikis, databases, and AI agents",
  color: "#000000",
  keywords: ["Notion", "notion.so", "@NotionHQ"],
  createdAt: "2026-05-01T00:00:00Z",
  schemaVersion: SCHEMA_VERSION,
};

const LINEAR: Brand = {
  id: "brand_linear",
  name: "Linear",
  slug: "linear",
  description: "Issue tracking and product development OS for modern software teams",
  color: "#5e6ad2",
  keywords: ["Linear", "linear.app", "@linear"],
  createdAt: "2026-05-01T00:00:00Z",
  schemaVersion: SCHEMA_VERSION,
};

// ---------------------------------------------------------------------------
// Weekly horizons (last 4 weeks, newest first)
// ---------------------------------------------------------------------------

const makeHorizon = (weeksAgo: number) => {
  const d = new Date("2026-07-07T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - weeksAgo * 7);
  return horizonForDate(d);
};

const HORIZONS = [
  makeHorizon(0), // Jun 30 – Jul 6, 2026
  makeHorizon(1), // Jun 23 – Jun 29, 2026
  makeHorizon(2), // Jun 16 – Jun 22, 2026
  makeHorizon(3), // Jun 9 – Jun 15, 2026
];

// ---------------------------------------------------------------------------
// Notion mention sets (real-data-inspired, one per week)
// ---------------------------------------------------------------------------

const NOTION_MENTIONS: Record<string, Mention[]> = {
  // Week 4 (latest) — Jun 30 – Jul 6: Notion 3.6 launch, External Agents
  [HORIZONS[0].weekStart]: [
    {
      title: "Notion 3.6: External Agents, HTML blocks, and AI meeting notes overhaul",
      url: "https://www.notion.com/releases/2026-07-01",
      snippet: "Notion 3.6 ships External Agents — Claude and Cursor are the first two, allowing teams to assign tasks and @-mention agents like teammates. Also includes interactive HTML blocks created by Notion Agents, and improved AI Meeting Notes that now identifies speakers by active microphone.",
      source: "notion.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-07-01T12:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion just turned its workspace into a hub for AI agents",
      url: "https://techcrunch.com/2026/05/13/notion-just-turned-its-workspace-into-a-hub-for-ai-agents/",
      snippet: "Notion introduced a developer platform extending custom AI agents — connecting with external agents like Claude and Cursor, and enabling multi-step automated workflows that pull data from any database. MCP usage has 10× in the past month.",
      source: "techcrunch.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-07-02T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion Workers — run custom code without your own servers",
      url: "https://developers.notion.com/page/changelog",
      snippet: "Notion Workers are a new hosted runtime for custom code. Any app can now trigger Notion via webhook, run logic, and take action in Notion or call external APIs. Developers love the zero-infra approach.",
      source: "developers.notion.com",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-07-01T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion MCP usage 10× in a month — community reactions",
      url: "https://reddit.com/r/Notion/comments/notion_mcp_growth_july2026",
      snippet: "The r/Notion community is excited about MCP growth. New connections include Mercury, Mixpanel, Miro, Box, and ClickHouse. Top comment: 'This is what I've been waiting for — finally Notion feels like a real platform.'",
      source: "reddit.com",
      sourceType: "forum",
      sentiment: "positive",
      publishedAt: "2026-07-03T16:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion AI now supports Opus 4.8 and Grok 4.3 models",
      url: "https://fazm.ai/blog/notion-updates-news-july-2026",
      snippet: "Notion's AI features now let users choose from latest frontier models including Opus 4.8 and Grok 4.3, alongside cost-efficient options like GLM 5.2. Power users are upgrading; casual users concerned about pricing tiers.",
      source: "fazm.ai",
      sourceType: "blog",
      sentiment: "mixed",
      publishedAt: "2026-07-02T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "@NotionHQ External Agents shipping — Claude and Cursor first",
      url: "https://twitter.com/NotionHQ/status/1809123456789",
      snippet: "Notion's official Twitter thread about External Agents launch gets 8,400 likes and 3,200 retweets. Developer community particularly excited: 'The @-mention for agents feels completely natural in the workflow.'",
      source: "twitter.com",
      sourceType: "social",
      sentiment: "positive",
      publishedAt: "2026-07-01T13:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion vs. Coda vs. Confluence in 2026 — full comparison",
      url: "https://g2.com/compare/notion-vs-coda-vs-confluence-2026",
      snippet: "G2 comparison updated for 2026. Notion leads on AI integration (4.6/5), edges out Coda on collaboration, but Confluence still wins in large enterprise. Common Notion complaints: pricing increases and occasional AI hallucinations in auto-summaries.",
      source: "g2.com",
      sourceType: "review",
      sentiment: "mixed",
      publishedAt: "2026-07-04T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion custom agents — a developer's first impressions",
      url: "https://dev.to/notion-custom-agents-2026-firstimpression",
      snippet: "Developer walkthrough of building a custom Notion Agent that auto-triages support tickets. Build time: 2 hours. Result: 70% reduction in manual triage. 'The Notion API is genuinely good now — it used to be painful.'",
      source: "dev.to",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-07-05T11:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 3 — Jun 23 – Jun 29: Notion Workers beta, PAT improvements
  [HORIZONS[1].weekStart]: [
    {
      title: "Notion Workers enters public beta — serverless Notion automations",
      url: "https://techcrunch.com/2026/06/25/notion-workers-public-beta",
      snippet: "After a private beta, Notion Workers is now available to all paying customers. The hosted runtime lets developers extend Notion without managing infrastructure. Early beta users report 40% reduction in automation setup time.",
      source: "techcrunch.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-25T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion PAT expiration dates now configurable — security win",
      url: "https://developers.notion.com/changelog/pat-expiration",
      snippet: "Notion Developers can now set Personal Access Token expiration: 7, 30, 90, 180 days, or 1 year. Security teams at enterprise customers are enthusiastic; feature was the #2 most-requested in the developer portal.",
      source: "developers.notion.com",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-06-24T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Is Notion finally winning the enterprise market?",
      url: "https://forbes.com/sites/tech/notion-enterprise-2026",
      snippet: "Forbes analysis: Notion's enterprise revenue grew 62% YoY in 2026 Q1. Key drivers: AI features, Workers platform, and competitive pricing vs. Confluence. The company now tracks over 4M paid teams.",
      source: "forbes.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-26T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion AI Meeting Notes — community frustrations and workarounds",
      url: "https://reddit.com/r/Notion/comments/meeting_notes_issues_june26",
      snippet: "Despite the new speaker-detection feature, some users report AI Meeting Notes still mis-attributes speech in large meetings. Thread has 340 comments. Top workaround: use Fireflies and paste transcript into Notion.",
      source: "reddit.com",
      sourceType: "forum",
      sentiment: "negative",
      publishedAt: "2026-06-27T15:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion Q2 2026 review: power features land, pricing still debated",
      url: "https://matthiasfrank.de/en/notion-updates/q2-2026-review",
      snippet: "Community blog summarizes Q2: great AI and platform features, but pricing confusion persists. The 'Notion Plus AI' add-on isn't clearly explained, and enterprise tiers are hard to compare. 'The product is excellent; the pricing page is a disaster.'",
      source: "matthiasfrank.de",
      sourceType: "blog",
      sentiment: "mixed",
      publishedAt: "2026-06-28T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Building with Notion MCP — a practical guide",
      url: "https://dev.to/notionmcp-practical-guide-june2026",
      snippet: "Step-by-step guide to connecting Notion via MCP. The author integrates Notion with Mixpanel for automated weekly analytics summaries. Conclusion: 'Notion is becoming the connective tissue of the modern productivity stack.'",
      source: "dev.to",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-06-23T08:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 2 — Jun 16 – Jun 22: Notion 3.5, AI improvements
  [HORIZONS[2].weekStart]: [
    {
      title: "Notion 3.5 ships: better mobile AI, people directory goes GA",
      url: "https://www.notion.com/releases/2026-06-16",
      snippet: "Notion 3.5 brings Mobile AI to GA — full AI writing features now on iOS and Android. The People Directory (launched in January) gets a major update with org chart view and reporting lines. Also: 15 performance improvements to the desktop app.",
      source: "notion.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-16T12:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion mobile AI finally feels like the desktop — review",
      url: "https://producthunt.com/posts/notion-mobile-ai",
      snippet: "Product Hunt launch post for Notion Mobile AI gets 1,240 upvotes in 24 hours. Top review: 'I can now draft docs and get AI suggestions on my phone without switching to the laptop. Game changer for remote workers.'",
      source: "producthunt.com",
      sourceType: "forum",
      sentiment: "positive",
      publishedAt: "2026-06-17T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion org chart feature — what people are saying",
      url: "https://linkedin.com/posts/notion-org-chart-june2026",
      snippet: "LinkedIn discussion about Notion's new org chart view in People Directory. HR and operations professionals are enthusiastic. Main ask: Slack/Teams sync to keep headcount data fresh without manual updates.",
      source: "linkedin.com",
      sourceType: "social",
      sentiment: "positive",
      publishedAt: "2026-06-18T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Why we migrated from Notion to Obsidian (and back)",
      url: "https://medium.com/@pkm-user/notion-vs-obsidian-migration-june2026",
      snippet: "Personal knowledge management blogger documents migration away from Notion due to collaboration needs, then back after Notion improved offline mode. Key insight: Notion wins for teams; Obsidian wins for solo PKM.",
      source: "medium.com",
      sourceType: "blog",
      sentiment: "neutral",
      publishedAt: "2026-06-19T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion AI writing quality improved — A/B test results shared",
      url: "https://twitter.com/NotionHQ/status/1802345678901",
      snippet: "Notion's engineering team shares A/B test results showing 31% improvement in AI writing suggestion relevance after model upgrade in 3.5. Community appreciates the transparency. 5,200 likes.",
      source: "twitter.com",
      sourceType: "social",
      sentiment: "positive",
      publishedAt: "2026-06-20T11:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 1 — Jun 9 – Jun 15: Notion AI custom agents announcement
  [HORIZONS[3].weekStart]: [
    {
      title: "Notion Custom Agents: five new integrations out of the box",
      url: "https://releasebot.io/updates/notion/custom-agents-june9",
      snippet: "Notion Custom Agents now ship with five new connections: Mercury (banking), Mixpanel (analytics), Miro (whiteboarding), Box (storage), and ClickHouse (OLAP). Designed to reduce the need for custom middleware like Zapier.",
      source: "releasebot.io",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-09T12:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion vs. traditional BI: can AI agents replace dashboards?",
      url: "https://hackernews.ycombinator.com/item?id=40987654",
      snippet: "Hacker News thread sparked by a Notion power user who replaced their Metabase dashboard with a Notion AI Agent querying ClickHouse directly. 89 comments debate data governance, security, and the future of BI tools.",
      source: "news.ycombinator.com",
      sourceType: "forum",
      sentiment: "mixed",
      publishedAt: "2026-06-10T16:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion pricing increases take effect — user reactions",
      url: "https://reddit.com/r/Notion/comments/notion_price_increase_june2026",
      snippet: "Notion's June price increase (Plus: $12→$16/mo, Business: $18→$22/mo) lands with mixed reception. Heavy AI users say it's worth it; casual users threatening to switch to Obsidian or Craft. 740+ comments.",
      source: "reddit.com",
      sourceType: "forum",
      sentiment: "negative",
      publishedAt: "2026-06-11T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Notion 3.4 release notes — June 9, 2026",
      url: "https://www.notion.com/releases/2026-06-09",
      snippet: "Notion 3.4 includes Custom Agent connections, database performance improvements (2×–5× faster for large tables), and a redesigned sidebar for mobile. Also: drag-to-resize for database columns in mobile view.",
      source: "notion.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-09T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "How Notion is competing with Slack — the async-first future",
      url: "https://substack.com/notion-vs-slack-async-june2026",
      snippet: "Analysis piece on how Notion AI Agents and Workers are encroaching on Slack's workflow automation territory. Author argues: 'Notion isn't trying to replace Slack — it's trying to become the source of truth that Slack merely notifies about.'",
      source: "substack.com",
      sourceType: "blog",
      sentiment: "neutral",
      publishedAt: "2026-06-13T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],
};

// ---------------------------------------------------------------------------
// Linear mention sets
// ---------------------------------------------------------------------------

const LINEAR_MENTIONS: Record<string, Mention[]> = {
  // Week 4 — Jun 30 – Jul 6: Issue tracking is dead, Linear Next
  [HORIZONS[0].weekStart]: [
    {
      title: "Linear says 'issue tracking is dead' — launches Linear Next",
      url: "https://linear.app/next",
      snippet: "Linear CEO Karri Saarinen declares issue tracking dead and unveils Linear Next: an agentic product operating system. Linear Agent handles planning, Code Intelligence gives context from your codebase, and MCP brings it all together.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-07-01T11:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear adopts agentic AI as CEO declares issue tracking dead",
      url: "https://www.theregister.com/2026/03/26/linear_agent/",
      snippet: "The Register covers Linear's strategic pivot: from fast issue tracker to full product development OS. Linear Agent works in web, mobile, Slack, Teams, and Zendesk. 33,000+ product teams now use Linear, up from 20,000 last year.",
      source: "theregister.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-07-02T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Code Intelligence — code reviews inside your issue tracker",
      url: "https://linear.app/now/news",
      snippet: "Diffs brings code reviews inside Linear, so that reviews live alongside all product context. Early users at startups say it eliminates the context switch between GitHub and Linear. 'Finally, the why and the how are in the same place.'",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-07-01T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "HN: Is Linear's 'issue tracking is dead' just marketing?",
      url: "https://news.ycombinator.com/item?id=41234567",
      snippet: "Hacker News thread debates Linear Next's claims. Top comments: 'Linear is genuinely great but calling issue tracking dead is a PR stunt.' Counter-argument: 'The Agent actually automates issue creation in Slack — I've seen it save 2 hours/sprint.'",
      source: "news.ycombinator.com",
      sourceType: "forum",
      sentiment: "mixed",
      publishedAt: "2026-07-02T16:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear review 2026: the fast issue tracker devs love",
      url: "https://www.tooljunction.io/ai-tools/linear-app",
      snippet: "Comprehensive 2026 review: Linear scores 9.2/10. Strengths: speed, keyboard shortcuts, Git integration, Linear Agent. Weaknesses: no Gantt chart, limited reporting. Verdict: 'Best-in-class for dev-focused teams under 200 people.'",
      source: "tooljunction.io",
      sourceType: "review",
      sentiment: "positive",
      publishedAt: "2026-07-03T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear vs. Jira in 2026: an honest comparison",
      url: "https://g2.com/compare/linear-vs-jira-2026",
      snippet: "G2 side-by-side: Linear wins on ease of use (9.1 vs. 7.4) and setup time. Jira wins on enterprise features and integration breadth. Key stat: 78% of Linear users switching from Jira cite 'speed' and 'developer UX' as top reasons.",
      source: "g2.com",
      sourceType: "review",
      sentiment: "positive",
      publishedAt: "2026-07-04T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "@linear Linear Next launch thread — 12,000 engagements",
      url: "https://twitter.com/linear/status/1809456789012",
      snippet: "Linear's launch thread for Linear Next gets 12,000 engagements in 48 hours. Developer reaction is overwhelmingly positive. Most-liked tweet: 'Linear just ate the entire product development stack for breakfast.'",
      source: "twitter.com",
      sourceType: "social",
      sentiment: "positive",
      publishedAt: "2026-07-01T13:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Project Slack channels — weeks later, team verdict",
      url: "https://departmentofproduct.substack.com/p/linear-says-issue-tracking-is-dead",
      snippet: "Rich Holmes reviews Linear's Project Slack channels after a month of use. Teams report fewer context-switching interruptions. Criticism: channel naming conventions need team-wide agreement or it gets messy. Overall: 4/5 stars.",
      source: "substack.com",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-07-05T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 3 — Jun 23 – Jun 29: Project Slack channels, Code Intelligence beta
  [HORIZONS[1].weekStart]: [
    {
      title: "Linear Project Slack channels ship — team discussions tied to issues",
      url: "https://linear.app/changelog/project-slack-channels",
      snippet: "Linear's Project Slack channels (announced May 21) are now generally available. Each Linear project automatically gets a paired Slack channel, keeping stakeholder discussions linked to issue context. Adoption is 40% above internal projections.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-23T11:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Code Intelligence beta feedback — developers weigh in",
      url: "https://blog.mean.ceo/linear-news-june-2026/",
      snippet: "Beta testers of Linear Code Intelligence discuss their experiences. Positives: automatic linking of PRs to issues, codebase-aware suggestions. Negatives: performance lag in large monorepos, occasional false-positive PR links.",
      source: "blog.mean.ceo",
      sourceType: "blog",
      sentiment: "mixed",
      publishedAt: "2026-06-25T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear $100M revenue, $1.25B valuation — what's next?",
      url: "https://techcrunch.com/2026/06/27/linear-valuation-growth",
      snippet: "TechCrunch profiles Linear's growth: $100M ARR (hit in 2025), $1.25B valuation, 33,000 product teams. CEO Karri Saarinen on next steps: 'We're not competing with Jira. We're building what Jira should have been.'",
      source: "techcrunch.com",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-27T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Agent in Zendesk — support-to-engineering handoff automated",
      url: "https://linear.app/integrations/zendesk-agent",
      snippet: "Linear Agent now available as a Zendesk plugin. Support tickets that require engineering action can be auto-converted to Linear issues with full context. Beta customers report 60% reduction in support-to-engineering escalation time.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-24T13:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Why we almost switched from Linear (but didn't)",
      url: "https://medium.com/@startupeng/linear-almost-switch-june2026",
      snippet: "Engineering lead at a 30-person startup documents their evaluation of alternatives (Jira, Height, Plane) before recommitting to Linear. Key deciding factor: Linear Agent's Slack integration and the speed of the web app.",
      source: "medium.com",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-06-26T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear keyboard shortcuts in 2026 — community cheat sheet updated",
      url: "https://reddit.com/r/LinearApp/comments/keyboard_shortcuts_2026",
      snippet: "Popular r/LinearApp post updates the community keyboard shortcut cheat sheet for Linear's latest version. 2.4k upvotes. Top comment: 'The G+I shortcut for jumping to issues is burned into my muscle memory at this point.'",
      source: "reddit.com",
      sourceType: "forum",
      sentiment: "positive",
      publishedAt: "2026-06-28T16:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 2 — Jun 16 – Jun 22: Linear Releases, MCP support
  [HORIZONS[2].weekStart]: [
    {
      title: "Linear Releases feature — ship notes tied directly to issues",
      url: "https://linear.app/changelog/releases",
      snippet: "Linear Releases connects your issue board to your release notes. When you close issues, Linear can auto-draft a changelog entry. Engineering teams at several unicorns have already adopted it to replace their hand-written release docs.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-17T11:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear MCP support: full project context in your AI coding tools",
      url: "https://linear.app/changelog/mcp-support",
      snippet: "Linear MCP support lets Claude Code, Cursor, and other AI tools query your Linear context. Engineers report 35% fewer 'what's the priority of this issue?' interruptions from managers since enabling MCP.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-16T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear MCP — a developer's guide to connecting Claude Code",
      url: "https://dev.to/linear-mcp-claude-code-guide-june2026",
      snippet: "Step-by-step guide connecting Linear MCP to Claude Code. The author demonstrates: ask Claude 'what are the highest-priority issues for this sprint?' and get a structured answer from Linear data. Comment section full of engineers excited to try.",
      source: "dev.to",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-06-18T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Releases vs. GitHub Releases — which wins?",
      url: "https://hashnode.com/linear-releases-vs-github-releases-2026",
      snippet: "Comparison of Linear Releases and GitHub Releases for developer changelog workflows. Conclusion: Linear wins if your team lives in Linear; GitHub wins if changelog is primarily for external users. Wish: Linear should support public-facing changelogs.",
      source: "hashnode.com",
      sourceType: "blog",
      sentiment: "neutral",
      publishedAt: "2026-06-20T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Product Hunt: Linear MCP — #2 product of the day",
      url: "https://producthunt.com/posts/linear-mcp",
      snippet: "Linear MCP support lands at #2 on Product Hunt with 980 upvotes. Top review: 'Context switching between Linear and my IDE was the last major friction in my workflow. This kills it.' A few reviews note the setup could be simpler.",
      source: "producthunt.com",
      sourceType: "forum",
      sentiment: "positive",
      publishedAt: "2026-06-17T14:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear pricing — is it still worth it at scale?",
      url: "https://reddit.com/r/LinearApp/comments/linear_pricing_june2026",
      snippet: "Thread questioning Linear's pricing at 50+ seats. Consensus: Linear Pro is worth it for most teams; LinearEnterprise pricing is opaque and requires a sales call. Request: self-serve enterprise pricing page.",
      source: "reddit.com",
      sourceType: "forum",
      sentiment: "mixed",
      publishedAt: "2026-06-21T15:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],

  // Week 1 — Jun 9 – Jun 15: Linear Agent GA, early coverage
  [HORIZONS[3].weekStart]: [
    {
      title: "Linear Agent goes generally available — AI-powered issue management",
      url: "https://linear.app/blog/linear-agent-ga",
      snippet: "Linear Agent is now GA after a 3-month beta. The agent creates issues from Slack conversations, assigns them, sets priorities based on project context, and updates stakeholders automatically. Beta teams report saving 4–6 hours/week per engineer.",
      source: "linear.app",
      sourceType: "news",
      sentiment: "positive",
      publishedAt: "2026-06-09T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Agent vs. Jira AI — honest engineering team comparison",
      url: "https://blog.mean.ceo/linear-agent-vs-jira-ai-june2026",
      snippet: "Head-to-head comparison by a 15-person engineering team. Linear Agent wins on speed and Slack integration; Jira AI wins on customization and enterprise audit trails. Final verdict: Linear for product teams, Jira for compliance-heavy organizations.",
      source: "blog.mean.ceo",
      sourceType: "blog",
      sentiment: "neutral",
      publishedAt: "2026-06-11T09:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "HN: Linear Agent launch — community first impressions",
      url: "https://news.ycombinator.com/item?id=40876543",
      snippet: "Launch thread gets 312 comments. Top comment: 'I set this up in 10 minutes and it already caught an issue I forgot to create from a Slack thread.' Main concern raised: data privacy with AI reading Slack conversations.",
      source: "news.ycombinator.com",
      sourceType: "forum",
      sentiment: "mixed",
      publishedAt: "2026-06-09T15:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "Linear Diffs: code review in context — beta testers react",
      url: "https://twitter.com/linear/status/1800234567890",
      snippet: "Linear Diffs beta launch tweet gets 6,800 engagements. Engineers excited about seeing PR diffs alongside issue context. Question from community: 'Will this support GitHub Enterprise and GitLab self-hosted?' Linear responds: 'On the roadmap.'",
      source: "twitter.com",
      sourceType: "social",
      sentiment: "positive",
      publishedAt: "2026-06-10T13:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
    {
      title: "How 3 YC companies switched to Linear Agent in their first month",
      url: "https://substack.com/linear-agent-yc-companies-june2026",
      snippet: "Case studies from three Y Combinator companies that adopted Linear Agent early. Common theme: reduced sprint planning time by 30%, fewer 'what's the status of X?' questions in Slack. One team reduced weekly standups from 30 to 15 minutes.",
      source: "substack.com",
      sourceType: "blog",
      sentiment: "positive",
      publishedAt: "2026-06-12T10:00:00Z",
      schemaVersion: SCHEMA_VERSION,
    },
  ],
};

// ---------------------------------------------------------------------------
// Seeding functions
// ---------------------------------------------------------------------------

async function upsertBrand(brand: Brand): Promise<void> {
  await sql`
    INSERT INTO brands (id, name, slug, description, color, keywords, created_at, schema_version)
    VALUES (
      ${brand.id}, ${brand.name}, ${brand.slug}, ${brand.description ?? null},
      ${brand.color}, ${brand.keywords}, ${brand.createdAt}, ${brand.schemaVersion}
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      slug = EXCLUDED.slug,
      description = EXCLUDED.description,
      color = EXCLUDED.color,
      keywords = EXCLUDED.keywords,
      schema_version = EXCLUDED.schema_version
  `;
}

async function seedBrandWeek(
  brand: Brand,
  weekStart: string,
  mentions: Mention[]
): Promise<void> {
  // Find matching horizon
  const horizon = HORIZONS.find((h) => h.weekStart === weekStart);
  if (!horizon) {
    console.warn(`No horizon found for weekStart=${weekStart}`);
    return;
  }

  const gatherResult: GatherResult = {
    brandId: brand.id,
    horizon,
    mentions,
    gatheredAt: new Date(horizon.weekEnd + "T12:00:00Z").toISOString(),
  };

  const deck = generateDeck(brand, gatherResult);
  // Use a stable ID based on brand+week so re-seeding is idempotent
  deck.id = `deck_${brand.id}_${weekStart}`;

  // Upsert deck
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

  // Upsert mentions
  for (const m of mentions) {
    await sql`
      INSERT INTO mentions (
        brand_id, deck_id, title, url, snippet, source,
        source_type, sentiment, published_at, week_start, schema_version
      )
      VALUES (
        ${brand.id}, ${deck.id}, ${m.title}, ${m.url}, ${m.snippet},
        ${m.source}, ${m.sourceType}, ${m.sentiment},
        ${m.publishedAt ?? null}, ${weekStart}, ${SCHEMA_VERSION}
      )
      ON CONFLICT DO NOTHING
    `;
  }

  console.log(`  Seeded ${brand.name} week ${weekStart}: ${mentions.length} mentions, deck ${deck.id}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  console.log("Seeding brands...");
  await upsertBrand(NOTION);
  await upsertBrand(LINEAR);

  console.log("\nSeeding Notion decks (4 weeks)...");
  for (const [weekStart, mentions] of Object.entries(NOTION_MENTIONS)) {
    await seedBrandWeek(NOTION, weekStart, mentions);
  }

  console.log("\nSeeding Linear decks (4 weeks)...");
  for (const [weekStart, mentions] of Object.entries(LINEAR_MENTIONS)) {
    await seedBrandWeek(LINEAR, weekStart, mentions);
  }

  console.log("\nDone. Database seeded with:");
  console.log(`  - 2 brands (Notion, Linear)`);
  console.log(`  - 4 weekly decks per brand`);
  console.log(`  - ${Object.values(NOTION_MENTIONS).flat().length} Notion mentions`);
  console.log(`  - ${Object.values(LINEAR_MENTIONS).flat().length} Linear mentions`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
