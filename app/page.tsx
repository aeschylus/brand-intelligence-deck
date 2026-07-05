import { readBrands } from "@/lib/store";
import { getDecksByBrand } from "@/lib/store";
import BrandCard from "./components/BrandCard";
import AddBrandForm from "./components/AddBrandForm";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const brands = readBrands();

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-5xl px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-zinc-900 tracking-tight">
              Brand Intelligence
            </h1>
            <p className="mt-0.5 text-sm text-zinc-500">
              Weekly decks for the brands you track
            </p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Add brand */}
        <div className="mb-8">
          <AddBrandForm />
        </div>

        {/* Brand grid */}
        {brands.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="text-lg font-medium text-zinc-400">No brands yet.</p>
            <p className="mt-1 text-sm text-zinc-400">
              Add your first brand above to start tracking.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
                {brands.length} {brands.length === 1 ? "brand" : "brands"} tracked
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {brands.map((brand) => {
                const decks = getDecksByBrand(brand.id);
                return (
                  <BrandCard key={brand.id} brand={brand} deckCount={decks.length} />
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
