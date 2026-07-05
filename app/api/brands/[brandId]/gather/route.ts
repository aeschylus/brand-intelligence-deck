import { NextRequest, NextResponse } from "next/server";
import { getBrand, upsertDeck } from "@/lib/store";
import { gatherForBrand } from "@/lib/gather";
import { generateDeck } from "@/lib/deck-generator";
import { currentWeekHorizon } from "@/lib/time";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ brandId: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const { brandId } = await params;
  const brand = await getBrand(brandId);
  if (!brand) {
    return NextResponse.json({ error: "Brand not found" }, { status: 404 });
  }

  const horizon = currentWeekHorizon();

  try {
    const result = await gatherForBrand(brand, horizon);
    const deck = generateDeck(brand, result);
    await upsertDeck(deck);
    return NextResponse.json(deck, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
