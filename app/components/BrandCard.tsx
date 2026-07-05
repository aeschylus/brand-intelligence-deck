"use client";

import Link from "next/link";
import { Brand } from "@/lib/types";

interface Props {
  brand: Brand;
  deckCount: number;
}

export default function BrandCard({ brand, deckCount }: Props) {
  return (
    <Link
      href={`/brands/${brand.id}`}
      className="group block rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition hover:shadow-md hover:-translate-y-0.5"
    >
      {/* Color accent bar */}
      <div
        className="mb-4 h-1 w-12 rounded-full"
        style={{ backgroundColor: brand.color }}
      />

      <h2 className="text-lg font-semibold text-zinc-900 group-hover:text-indigo-600 transition-colors">
        {brand.name}
      </h2>

      {brand.description && (
        <p className="mt-1 text-sm text-zinc-500 line-clamp-2">
          {brand.description}
        </p>
      )}

      <div className="mt-4 flex items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {brand.keywords.slice(0, 3).map((kw) => (
            <span
              key={kw}
              className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600"
            >
              {kw}
            </span>
          ))}
          {brand.keywords.length > 3 && (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-400">
              +{brand.keywords.length - 3}
            </span>
          )}
        </div>

        <span className="text-sm text-zinc-400">
          {deckCount} {deckCount === 1 ? "deck" : "decks"}
        </span>
      </div>
    </Link>
  );
}
