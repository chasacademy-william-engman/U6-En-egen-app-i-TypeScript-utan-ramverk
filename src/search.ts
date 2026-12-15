import type { Stop } from "./types";
import type { ButtonState } from "./types";

export const SEARCH_BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Sök",
  loading: "Söker",
  success: "Klart!",
  error: "Försök igen",
};

export function findStops(stops: Stop[], query: string): Stop[] {
  const q = query.trim().toLowerCase();
  if (q === "") return [];

  return stops
    .filter((stop) => stop.name.toLowerCase().includes(q))
    .slice(0, 8); // show at most 8 results
}
