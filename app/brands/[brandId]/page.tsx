import { notFound } from "next/navigation";
import Link from "next/link";
import { getBrand, getDecksByBrand } from "@/lib/store";
import DeckCard from "@/app/components/DeckCard";
import GatherButton from "@/app/components/GatherButton";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ brandId: string }> };

export default async function BrandPage({ params }: Props) {
  const { brandId } = await params;
  const [brand, decks] = await Promise.all([
    getBrand(brandId),
    getDecksByBrand(brandId),
  ]);
  if (!brand) notFound();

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
            <span className="text-zinc-700">{brand.name}</span>
          </nav>

          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {/* Color swatch */}
              <div
                className="h-10 w-10 rounded-xl shrink-0"
                style={{ backgroundColor: brand.color }}
              />
              <div>
                <h1 className="text-xl font-bold text-zinc-900">{brand.name}</h1>
                {brand.description && (
                  <p className="text-sm text-zinc-500">{brand.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Keywords */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {brand.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Gather action */}
        <div className="mb-8">
          <GatherButton brandId={brand.id} />
        </div>

        {/* Decks list */}
        {decks.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-lg font-medium text-zinc-400">No decks yet.</p>
            <p className="mt-1 text-sm text-zinc-400">
              Click "Generate this week's deck" to create the first one.
            </p>
          </div>
        ) : (
          <>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-400">
              {decks.length} {decks.length === 1 ? "deck" : "decks"} — newest first
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {decks.map((deck) => (
                <DeckCard key={deck.id} deck={deck} brandColor={brand.color} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
