import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { readBrands, upsertBrand } from "@/lib/store";
import { Brand, SCHEMA_VERSION } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const brands = await readBrands();
  return NextResponse.json(brands);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, description, color, keywords } = body as {
    name: string;
    description?: string;
    color?: string;
    keywords?: string[];
  };

  if (!name?.trim()) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }

  const brand: Brand = {
    id: nanoid(),
    name: name.trim(),
    slug: name.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
    description: description?.trim(),
    color: color ?? "#6366f1",
    keywords: keywords?.length ? keywords : [name.trim()],
    createdAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
  };

  await upsertBrand(brand);
  return NextResponse.json(brand, { status: 201 });
}
