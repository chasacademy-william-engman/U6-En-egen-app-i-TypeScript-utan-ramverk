import type { Departure, Verdict } from "./types";

// Så många minuter före avgången vill man vara framme för att det ska räknas som "Hinner".
const MARGIN_MINUTES = 1;

// Hur mycket snabbare man är när man springer än när man går.
const RUN_SPEEDUP = 1.5;

// När avgången går: den väntade tiden, eller tidtabellen för en inställd avgång.
export function leavesAt(departure: Departure): Date {
  const { status } = departure;
  if (status.kind === "onTime") return status.time;
  if (status.kind === "delayed") return status.expected;
  return status.scheduled;
}

// Avgångar som inte har gått än, de närmaste först, högst max stycken.
export function upcoming(
  departures: Departure[],
  now: Date,
  max: number,
): Departure[] {
  return departures
    .filter((departure) => leavesAt(departure) >= now)
    .sort((a, b) => leavesAt(a).getTime() - leavesAt(b).getTime())
    .slice(0, max);
}

// null för en inställd avgång: den går inte, så det finns inget att hinna.
export function getVerdict(
  departure: Departure,
  walkMinutes: number,
  now: Date,
): Verdict | null {
  const { status } = departure;
  if (status.kind === "cancelled") return null;

  const leaves = status.kind === "delayed" ? status.expected : status.time;
  const minutesLeft = (leaves.getTime() - now.getTime()) / 60_000;

  if (minutesLeft >= walkMinutes + MARGIN_MINUTES) return "hinner";
  if (minutesLeft >= walkMinutes / RUN_SPEEDUP) return "spring";
  return "missar";
}
