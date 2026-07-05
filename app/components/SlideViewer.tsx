"use client";

import { useState } from "react";
import { DeckSlide, Mention } from "@/lib/types";

interface Props {
  slides: DeckSlide[];
  brandColor: string;
}

const SLIDE_TYPE_ICON: Record<DeckSlide["type"], string> = {
  overview: "◆",
  sentiment: "◉",
  mentions: "◎",
  changes: "▲",
  summary: "◈",
};

function MentionItem({ mention }: { mention: Mention }) {
  return (
    <a
      href={mention.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-zinc-200 bg-zinc-50 p-4 hover:border-zinc-300 hover:bg-white transition-colors group"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-zinc-900 group-hover:text-indigo-600 transition-colors leading-snug">
          {mention.title}
        </p>
        <span className="shrink-0 text-xs text-zinc-400 mt-0.5">{mention.source}</span>
      </div>
      <p className="mt-1.5 text-xs text-zinc-500 leading-relaxed line-clamp-2">
        {mention.snippet}
      </p>
    </a>
  );
}

function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br />");
}

function SlideContent({ slide }: { slide: DeckSlide }) {
  return (
    <div className="flex flex-col gap-5">
      {/* Content */}
      {slide.content && (
        <p
          className="text-zinc-600 text-base leading-relaxed"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(slide.content) }}
        />
      )}

      {/* Mentions */}
      {slide.mentions && slide.mentions.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {slide.mentions.map((m, i) => (
            <MentionItem key={i} mention={m} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SlideViewer({ slides, brandColor }: Props) {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];
  if (!slide) return null;

  return (
    <div>
      {/* Slide nav tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {slides.map((s, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`shrink-0 flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              i === current
                ? "bg-zinc-900 text-white"
                : "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700"
            }`}
          >
            <span className="text-[10px]">{SLIDE_TYPE_ICON[s.type]}</span>
            {s.type.charAt(0).toUpperCase() + s.type.slice(1)}
          </button>
        ))}
      </div>

      {/* Slide card */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm min-h-80">
        {/* Top accent line */}
        <div
          className="mb-6 h-1 w-16 rounded-full"
          style={{ backgroundColor: brandColor }}
        />

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-zinc-900 leading-tight">
            {slide.title}
          </h2>
          {slide.subtitle && (
            <p className="mt-1.5 text-base text-zinc-500">{slide.subtitle}</p>
          )}
        </div>

        <SlideContent slide={slide} />
      </div>

      {/* Prev / Next */}
      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Previous
        </button>

        <span className="text-sm text-zinc-400">
          {current + 1} / {slides.length}
        </span>

        <button
          onClick={() => setCurrent((c) => Math.min(slides.length - 1, c + 1))}
          disabled={current === slides.length - 1}
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}
