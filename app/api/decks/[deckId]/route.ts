import { NextResponse } from "next/server";
import { getDeck } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ deckId: string }> };

export async function GET(_req: Request, { params }: Params) {
  const { deckId } = await params;
  const deck = await getDeck(deckId);
  if (!deck) {
    return NextResponse.json({ error: "Deck not found" }, { status: 404 });
  }
  return NextResponse.json(deck);
}
