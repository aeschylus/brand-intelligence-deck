import { NextRequest, NextResponse } from "next/server";
import { readDecks, getDecksByBrand } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const brandId = searchParams.get("brandId");

  const decks = brandId ? getDecksByBrand(brandId) : readDecks();
  return NextResponse.json(decks);
}
