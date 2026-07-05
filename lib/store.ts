/**
 * File-backed JSON store for brands and decks.
 * Pure functional reads; writes return new state without mutating in place.
 * All I/O is isolated here so the rest of the app stays side-effect-free.
 */

import fs from "fs";
import path from "path";
import { Brand, Deck } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const BRANDS_FILE = path.join(DATA_DIR, "brands.json");
const DECKS_FILE = path.join(DATA_DIR, "decks.json");

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const ensureDataDir = (): void => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

const readJson = <T>(filePath: string, fallback: T): T => {
  try {
    ensureDataDir();
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeJson = <T>(filePath: string, data: T): void => {
  ensureDataDir();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
};

// ---------------------------------------------------------------------------
// Brands
// ---------------------------------------------------------------------------

export const readBrands = (): Brand[] => readJson<Brand[]>(BRANDS_FILE, []);

export const writeBrands = (brands: Brand[]): void =>
  writeJson(BRANDS_FILE, brands);

export const getBrand = (id: string): Brand | undefined =>
  readBrands().find((b) => b.id === id);

export const upsertBrand = (brand: Brand): Brand => {
  const brands = readBrands();
  const idx = brands.findIndex((b) => b.id === brand.id);
  const next =
    idx >= 0
      ? [...brands.slice(0, idx), brand, ...brands.slice(idx + 1)]
      : [...brands, brand];
  writeBrands(next);
  return brand;
};

export const deleteBrand = (id: string): boolean => {
  const brands = readBrands();
  const next = brands.filter((b) => b.id !== id);
  if (next.length === brands.length) return false;
  writeBrands(next);
  return true;
};

// ---------------------------------------------------------------------------
// Decks
// ---------------------------------------------------------------------------

export const readDecks = (): Deck[] => readJson<Deck[]>(DECKS_FILE, []);

export const writeDecks = (decks: Deck[]): void =>
  writeJson(DECKS_FILE, decks);

export const getDeck = (id: string): Deck | undefined =>
  readDecks().find((d) => d.id === id);

export const getDecksByBrand = (brandId: string): Deck[] =>
  readDecks()
    .filter((d) => d.brandId === brandId)
    .sort(
      (a, b) =>
        new Date(b.horizon.weekStart).getTime() -
        new Date(a.horizon.weekStart).getTime()
    );

export const upsertDeck = (deck: Deck): Deck => {
  const decks = readDecks();
  const idx = decks.findIndex((d) => d.id === deck.id);
  const next =
    idx >= 0
      ? [...decks.slice(0, idx), deck, ...decks.slice(idx + 1)]
      : [...decks, deck];
  writeDecks(next);
  return deck;
};
