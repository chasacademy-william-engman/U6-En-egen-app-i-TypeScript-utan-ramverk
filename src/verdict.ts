import type { Departure, Verdict } from "./types";

// Så många minuter före avgången vill man vara framme för att det ska räknas som "Hinner".
const MARGIN_MINUTES = 1;

// Hur mycket snabbare man är när man springer än när man går.
const RUN_SPEEDUP = 1.5;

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
