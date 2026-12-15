// Gränsen. Här går datan utifrån över till appens egna typer.
//
// In kommer unknown: svaret från fetch, och det som låg i localStorage.
// Ut kommer typerna från types.ts, eller ett besked om att datan inte gick att använda.
//
// Gränsen gör två saker:
//
//   1. Kontrollerar. Är det ett objekt? Finns fälten? Har de rätt typ?
//      Det är här dina type guards bor.
//
//   2. Översätter. Datan utifrån byggs om till appens språk.
//      Ta bara med det appen använder, och ge det appens egna namn.
//
// Ingen annan fil läser rådata. Allt innanför gränsen litar på typerna,
// och behöver därför inte kontrollera något en gång till.

import type { Stop, SavedStop, ParsedList } from "./types";

// ---------- Exemplet ----------
//
// Exemplet känner bara igen evenemang, och tar bara med id och titel.
// Prova ?source=trasig och ?source=sl och se vad gränsen säger.
//
// Två beslut är redan tagna här. Är de rätt för din app?
//   - Saknas hela listan kastas ett fel, och appen visar felläget.
//   - Är en enda rad trasig hoppas den över, och resten visas.

/* Generic Parse Function*/
export function parseList<T>(
  data: unknown,
  parseItem: (raw: unknown) => T | null,
): ParsedList<T> | null {
  if (!Array.isArray(data)) return null;

  const rawItems: unknown[] = data;
  const items: T[] = [];
  let skipped = 0;

  for (const raw of rawItems) {
    const item = parseItem(raw);
    if (item === null) {
      skipped++;
    } else {
      items.push(item);
    }
  }

  return { items, skipped };
}

export function parseStops(data: unknown): ParsedList<Stop> {
  const parsed = parseList(data, parseStop);
  // A broken response from SL is a real error.
  if (parsed === null)
    throw new Error("datan är inte en lista med hållplatser");
  return parsed;
}

export function parseSavedStops(data: unknown): ParsedList<SavedStop> {
  // Nothing saved yet is normal: start with an empty list.
  return parseList(data, parseSavedStop) ?? { items: [], skipped: 0 };
}

/* Type Guards */

function parseStop(raw: unknown): Stop | null {
  if (typeof raw !== "object" || raw === null) return null;
  if (!("id" in raw) || typeof raw.id !== "number") return null;
  if (!("name" in raw) || typeof raw.name !== "string") return null;

  return { id: raw.id, name: raw.name };
}

function parseSavedStop(raw: unknown): SavedStop | null {
  if (typeof raw !== "object" || raw === null) return null;
  if (!("id" in raw) || typeof raw.id !== "number") return null;
  if (!("name" in raw) || typeof raw.name !== "string") return null;
  if (!("walkMinutes" in raw) || typeof raw.walkMinutes !== "number")
    return null;

  return { id: raw.id, name: raw.name, walkMinutes: raw.walkMinutes };
}
