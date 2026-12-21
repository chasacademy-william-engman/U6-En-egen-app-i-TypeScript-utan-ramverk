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

import type {
  Stop,
  SavedStop,
  ParsedList,
  Departure,
  DepartureStatus,
} from "./types";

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
  if (data === null) return { items: [], skipped: 0 }; // inget sparat än
  return parseList(data, parseSavedStop) ?? { items: [], skipped: 1 }; // inte en lista
}

/* Type Guards */

// Stop typeguards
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

// Departure typeguards
const DELAY_LIMIT_MINUTES = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Gör om SL:s tidstext till en Date. null om texten inte är en giltig tid.
function parseTime(text: string): Date | null {
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Kontrollerar en avgång från SL.
function parseDeparture(raw: unknown): Departure | null {
  if (!isRecord(raw) || !isRecord(raw.line)) return null;

  const { destination, state, scheduled, expected } = raw;
  const line = raw.line.designation;
  if (
    typeof line !== "string" ||
    typeof destination !== "string" ||
    typeof state !== "string" ||
    typeof scheduled !== "string"
  )
    return null;

  const planned = parseTime(scheduled);
  const actual = typeof expected === "string" ? parseTime(expected) : planned;
  if (planned === null || actual === null) return null;

  return { line, destination, status: toStatus(state, planned, actual) };
}

// Översätter SL:s tre fält till appens status.
function toStatus(
  state: string,
  scheduled: Date,
  expected: Date,
): DepartureStatus {
  if (state === "CANCELLED") return { kind: "cancelled", scheduled };

  const delayMinutes = Math.round(
    (expected.getTime() - scheduled.getTime()) / 60_000,
  );
  if (delayMinutes >= DELAY_LIMIT_MINUTES) {
    return { kind: "delayed", scheduled, expected, delayMinutes };
  }
  return { kind: "onTime", time: expected };
}

export function parseDepartures(data: unknown): ParsedList<Departure> {
  if (!isRecord(data)) throw new Error("svaret från SL är inte ett objekt");

  const parsed = parseList(data.departures, parseDeparture);
  if (parsed === null)
    throw new Error("svaret innehåller ingen lista med avgångar");
  return parsed;
}
