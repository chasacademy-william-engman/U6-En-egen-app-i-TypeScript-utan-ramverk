import type { SavedStop } from "./types";

const KEY = "hinner-jag:stops";

export function readSaved(): unknown {
  const text = localStorage.getItem(KEY);
  if (text === null || text.trim() === "") return null;

  try {
    const data: unknown = JSON.parse(text);
    return data;
  } catch {
    return text;
  }
}

export function writeSaved(stops: SavedStop[]): void {
  localStorage.setItem(KEY, JSON.stringify(stops));
}

export function removeSaved(stops: SavedStop[], id: number): SavedStop[] {
  const remaining = stops.filter((stop) => stop.id !== id);
  writeSaved(remaining);
  return remaining;
}
