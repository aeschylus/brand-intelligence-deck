import { notFound } from "next/navigation";
import Link from "next/link";
import { getBrand, getDeck } from "@/lib/store";
import { DeckSlide } from "@/lib/types";
import SlideViewer from "@/app/components/SlideViewer";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ brandId: string; deckId: string }> };

export default async function DeckPage({ params }: Props) {
  const { brandId, deckId } = await params;
  const brand = getBrand(brandId);
  const deck = getDeck(deckId);
  if (!brand || !deck) notFound();

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-5">
          <nav className="mb-3 text-sm text-zinc-400">
            <Link href="/" className="hover:text-zinc-700 transition-colors">
              Brands
            </Link>
            <span className="mx-2">/</span>
            <Link
              href={`/brands/${brand.id}`}
              className="hover:text-zinc-700 transition-colors"
            >
              {brand.name}
            </Link>
            <span className="mx-2">/</span>
            <span className="text-zinc-700">{deck.horizon.label}</span>
          </nav>

          <div className="flex items-center gap-3">
            <div
              className="h-8 w-8 rounded-lg shrink-0"
              style={{ backgroundColor: brand.color }}
            />
            <div>
              <h1 className="text-xl font-bold text-zinc-900">
                {brand.name} — {deck.horizon.label}
              </h1>
              <p className="text-sm text-zinc-500">
                {deck.mentionCount} mentions · {deck.slides.length} slides ·{" "}
                {deck.topSources.slice(0, 3).join(", ")}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Slide viewer */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        <SlideViewer slides={deck.slides} brandColor={brand.color} />
      </main>
    </div>
  );
}
