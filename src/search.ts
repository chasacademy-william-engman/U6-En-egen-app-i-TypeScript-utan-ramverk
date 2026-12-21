import type { Stop } from "./types";

export function findStops(stops: Stop[], query: string): Stop[] {
  const q = query.trim().toLowerCase();
  if (q === "") return [];

  return stops
    .filter((stop) => stop.name.toLowerCase().includes(q))
    .slice(0, 8); // show at most 8 results
}
