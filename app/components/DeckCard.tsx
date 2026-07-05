"use client";

import Link from "next/link";
import { Deck } from "@/lib/types";
import { formatShort } from "@/lib/time";

interface Props {
  deck: Deck;
  brandColor?: string;
}

export default function DeckCard({ deck, brandColor = "#6366f1" }: Props) {
  return (
    <Link
      href={`/brands/${deck.brandId}/decks/${deck.id}`}
      className="group block rounded-xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
    >
      {/* Week range */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: brandColor }}
        />
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
          {deck.horizon.label}
        </span>
      </div>

      <p className="text-sm font-medium text-zinc-800 group-hover:text-indigo-600 transition-colors">
        {deck.slides.length} slides
      </p>

      <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
        <span>{deck.mentionCount} mentions</span>
        <span>{formatShort(deck.generatedAt.slice(0, 10))}</span>
      </div>

      {deck.topSources.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1">
          {deck.topSources.slice(0, 3).map((src) => (
            <span
              key={src}
              className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500"
            >
              {src}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
