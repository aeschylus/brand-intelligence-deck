import { NextRequest, NextResponse } from "next/server";
import { readDecks, getDecksByBrand } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const brandId = searchParams.get("brandId");

  const decks = brandId ? await getDecksByBrand(brandId) : await readDecks();
  return NextResponse.json(decks);
}
