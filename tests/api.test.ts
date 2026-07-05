/**
 * API route integration tests.
 * Tests the actual API route handlers directly (not via HTTP),
 * verifying request shapes and DB interaction end-to-end.
 */

import { describe, it, expect, afterAll } from "vitest";
import { NextRequest } from "next/server";
import { GET as brandsGET, POST as brandsPOST } from "@/app/api/brands/route";
import { GET as decksGET } from "@/app/api/decks/route";
import { GET as deckByIdGET } from "@/app/api/decks/[deckId]/route";
import { deleteBrand, getBrand } from "@/lib/store";

const CREATED_IDS: string[] = [];

afterAll(async () => {
  // Clean up any brands created during tests (cascades to decks)
  for (const id of CREATED_IDS) {
    await deleteBrand(id).catch(() => {});
  }
});

describe("GET /api/brands", () => {
  it("returns 200 with an array of brands", async () => {
    const res = await brandsGET();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    // Seeded brands should be present
    const names = body.map((b: { name: string }) => b.name);
    expect(names).toContain("Notion");
    expect(names).toContain("Linear");
  });

  it("each brand has the required fields", async () => {
    const res = await brandsGET();
    const body = await res.json();
    for (const brand of body) {
      expect(brand.id).toBeTruthy();
      expect(brand.name).toBeTruthy();
      expect(brand.slug).toBeTruthy();
      expect(brand.color).toBeTruthy();
      expect(Array.isArray(brand.keywords)).toBe(true);
      expect(brand.createdAt).toBeTruthy();
      expect(brand.schemaVersion).toBe(2);
    }
  });
});

describe("POST /api/brands", () => {
  it("creates a brand and returns 201 with the brand object", async () => {
    const req = new NextRequest("http://localhost/api/brands", {
      method: "POST",
      body: JSON.stringify({
        name: "Test API Brand",
        description: "Created by API test",
        color: "#10b981",
        keywords: ["test-api", "api-testing"],
      }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await brandsPOST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.name).toBe("Test API Brand");
    expect(body.slug).toBe("test-api-brand");
    expect(body.color).toBe("#10b981");
    expect(body.keywords).toEqual(["test-api", "api-testing"]);
    expect(body.id).toBeTruthy();
    CREATED_IDS.push(body.id);
  });

  it("defaults keywords to [name] when not provided", async () => {
    const req = new NextRequest("http://localhost/api/brands", {
      method: "POST",
      body: JSON.stringify({ name: "No Keywords Brand" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await brandsPOST(req);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.keywords).toEqual(["No Keywords Brand"]);
    CREATED_IDS.push(body.id);
  });

  it("returns 400 when name is missing", async () => {
    const req = new NextRequest("http://localhost/api/brands", {
      method: "POST",
      body: JSON.stringify({ description: "no name" }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await brandsPOST(req);
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  it("returns 400 when name is empty string", async () => {
    const req = new NextRequest("http://localhost/api/brands", {
      method: "POST",
      body: JSON.stringify({ name: "   " }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await brandsPOST(req);
    expect(res.status).toBe(400);
  });

  it("persists the brand to the database", async () => {
    const uniqueName = `Persistence Test ${Date.now()}`;
    const req = new NextRequest("http://localhost/api/brands", {
      method: "POST",
      body: JSON.stringify({ name: uniqueName }),
      headers: { "Content-Type": "application/json" },
    });
    const res = await brandsPOST(req);
    const body = await res.json();
    CREATED_IDS.push(body.id);

    // Verify it's actually in the DB
    const fetched = await getBrand(body.id);
    expect(fetched).toBeDefined();
    expect(fetched!.name).toBe(uniqueName);
  });
});

describe("GET /api/decks", () => {
  it("returns all decks when no brandId is given", async () => {
    const req = new NextRequest("http://localhost/api/decks");
    const res = await decksGET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(8); // 4 weeks × 2 brands seeded
  });

  it("returns only decks for the specified brandId", async () => {
    const req = new NextRequest("http://localhost/api/decks?brandId=brand_notion");
    const res = await decksGET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(4);
    for (const deck of body) {
      expect(deck.brandId).toBe("brand_notion");
    }
  });

  it("returns empty array for unknown brandId", async () => {
    const req = new NextRequest("http://localhost/api/decks?brandId=unknown_brand_xyz");
    const res = await decksGET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual([]);
  });

  it("each deck has the correct shape", async () => {
    const req = new NextRequest("http://localhost/api/decks?brandId=brand_linear");
    const res = await decksGET(req);
    const body = await res.json();
    for (const deck of body) {
      expect(deck.id).toBeTruthy();
      expect(deck.brandId).toBe("brand_linear");
      expect(deck.horizon.weekStart).toBeTruthy();
      expect(deck.horizon.weekEnd).toBeTruthy();
      expect(deck.horizon.label).toBeTruthy();
      expect(Array.isArray(deck.slides)).toBe(true);
      expect(deck.slides.length).toBe(5);
      expect(typeof deck.mentionCount).toBe("number");
      expect(deck.schemaVersion).toBe(2);
    }
  });
});

describe("GET /api/decks/[deckId]", () => {
  it("returns 200 and the deck for a valid deck id", async () => {
    // Get a known deck id from the seeded data
    const req = new NextRequest("http://localhost/api/decks?brandId=brand_notion");
    const listRes = await decksGET(req);
    const decks = await listRes.json();
    const deckId = decks[0].id;

    const res = await deckByIdGET(new Request(`http://localhost/api/decks/${deckId}`), {
      params: Promise.resolve({ deckId }),
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(deckId);
    expect(Array.isArray(body.slides)).toBe(true);
  });

  it("returns 404 for a non-existent deck id", async () => {
    const res = await deckByIdGET(new Request("http://localhost/api/decks/nonexistent"), {
      params: Promise.resolve({ deckId: "nonexistent_deck_id" }),
    });
    expect(res.status).toBe(404);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });
});
