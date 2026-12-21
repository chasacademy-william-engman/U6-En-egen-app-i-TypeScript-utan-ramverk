import { fetchJson, departuresUrl, SITES_URL } from "./api";
import { parseSavedStops, parseStops, parseDepartures } from "./parse";
import {
  renderSearchResults,
  renderSavedList,
  renderDepartures,
  renderDeparturesHeader,
} from "./render";
import { findStops, SEARCH_BUTTON_LABEL } from "./search";
import type {
  Stop,
  SavedStop,
  Departure,
  DepartureView,
  ButtonState,
} from "./types";
import { writeSaved, readSaved, removeSaved } from "./storage";
import { getVerdict } from "./verdict";
import "./style.css";

// Vilken data som laddas: ?source=events (standard) | trasig | sl | broken
// Vilken hållplats, när källan är sl: ?site=1002
// Hur långsamt nätet låtsas vara: ?latency=1500 (millisekunder, standard 800)
const params = new URLSearchParams(location.search);
const source = params.get("source");
const latency = Number(params.get("latency") ?? 800);

// ---------- 1. el – alla delar av sidan som vi uppdaterar ----------

function find(selector: string): HTMLElement {
  const found = document.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`Hittar inte ${selector} i index.html`);
  return found;
}

function findButton(selector: string): HTMLButtonElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLButtonElement))
    throw new Error(`${selector} är inte en knapp`);
  return found;
}

function findInput(selector: string): HTMLInputElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLInputElement))
    throw new Error(`${selector} är inte en knapp`);
  return found;
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  searchButton: findButton("#search-button"),
  searchlabel: find(".search-button__label"),
  searchForm: find("#search-form"),
  searchInput: findInput("#search-bar"),
  searchLabel: find(".search-button__label"),
  searchResults: find("#search-results"),
  searchStatus: find("#search-status"),
  savedList: find("#saved-list"),
  savedStopStatus: find("#saved-stops-status"),
  status: find("#status"),
  departures: find(".departures"),
  departuresMessage: find("#departures-message"),
  departuresHeading: find("#departures-heading"),
  departuresMeta: find("#departures-meta"),
};

// ---------- 2. state – allt appen vet just nu ----------

// state innehåller bara appens egna typer, aldrig unknown.
// Exemplet vet väldigt lite. Vilka lägen kan din app vara i, och vad vet den i varje läge?
const savedStops = parseSavedStops(readSaved()).items;

const state: {
  departures: Departure[];
  skipped: number;
  saved: SavedStop[];
  selectedId: number | null;
} = {
  departures: [],
  skipped: 0,
  saved: savedStops,
  selectedId: savedStops[0]?.id ?? null, // the first saved stop, or none
};

const searchState: { allStops: Stop[]; results: Stop[] } = {
  allStops: [],
  results: [],
};

// ---------- 3. Actions – de enda funktionerna som ändrar något ---------

function renderSearch(): void {
  renderSearchResults(el.searchResults, searchState.results, state.saved);

  const count = searchState.results.length;
  const word = count === 1 ? "hållplats" : "hållplatser";

  el.searchStatus.textContent = `${count} ${word} hittades.`;
}

const BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Uppdatera",
  loading: "Uppdaterar…",
  success: "Klart!",
  error: "Försök igen",
};

let resetTimer: number | undefined;

// TypeScript säger bara vilket läge knappen är i. style.css bestämmer hur läget ser ut.
function setButtonState(
  button: HTMLButtonElement,
  label: HTMLSpanElement,
  labels: Record<ButtonState, string>,
  buttonState: ButtonState,
): void {
  button.dataset.state = buttonState;
  label.textContent = labels[buttonState];
  button.disabled = buttonState === "loading";

  window.clearTimeout(resetTimer);
  if (buttonState === "success") {
    resetTimer = window.setTimeout(
      () => setButtonState(button, label, labels, "idle"),
      1500,
    );
  }
}

// Räknar ut omdömet för varje avgång och ritar listan med rubrik och klocka.
function renderDepartureList(): void {
  const stop = state.saved.find((s) => s.id === state.selectedId);
  const now = new Date();

  const views: DepartureView[] =
    stop === undefined
      ? []
      : state.departures.map((departure) => ({
          ...departure,
          verdict: getVerdict(departure, stop.walkMinutes, now),
        }));

  renderDeparturesHeader(el.departuresHeading, el.departuresMeta, stop, now);
  renderDepartures(el.departures, views);
}

// Hela vägen, i tre rader: hämta utifrån, gå över gränsen, spara i state.
async function showDepartures(): Promise<void> {
  const id = state.selectedId; // vilken hållplats den här hämtningen gäller
  if (id === null) return;

  setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "loading");

  try {
    const data = await fetchJson(departuresUrl(id, source), latency);

    if (state.selectedId !== id) return;

    const parsed = parseDepartures(data);
    state.departures = parsed.items;
    state.skipped = parsed.skipped;

    renderDepartureList();

    const skipped =
      state.skipped > 0 ? ` ${state.skipped} kunde inte visas.` : "";
    el.status.textContent = `Visar ${state.departures.length} avgångar.${skipped}`;

    setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "success");
  } catch (error) {
    if (state.selectedId !== id) return;

    const message = error instanceof Error ? error.message : String(error);
    setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "error");
    el.status.textContent = `Kunde inte hämta avgångar (${message}).`;
  }
}

async function search(): Promise<void> {
  const searchButton = el.searchButton;
  const searchLabel = el.searchLabel;
  const query = el.searchInput.value;

  setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "loading");

  try {
    if (searchState.allStops.length === 0) {
      const data = await fetchJson(SITES_URL, latency);
      const parsed = parseStops(data);
      searchState.allStops = parsed.items;
    }

    searchState.results = findStops(searchState.allStops, query);
    renderSearch();
    setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "idle");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "error");
    el.searchStatus.textContent = `Kunde inte hämta hållplatser (${message}).`;
  }
}

// ---------- 4. Storage Handler ----------
function pickStop(id: number): void {
  if (id === state.selectedId) return;

  state.selectedId = id;
  renderSavedList(
    el.savedList,
    state.saved,
    state.selectedId,
    el.savedStopStatus,
  );
  void showDepartures(); // senare: hämta avgångar för den valda
}

function saveStop(form: HTMLFormElement): void {
  const id = Number(form.dataset.stopId);
  const walkMinutes = Number(new FormData(form).get("minutes"));

  const stop = searchState.results.find((s) => s.id === id);
  if (stop === undefined || !Number.isInteger(walkMinutes) || walkMinutes < 1)
    return;

  const saved: SavedStop = { ...stop, walkMinutes };

  state.saved = [...state.saved.filter((stop) => stop.id !== id), saved];
  writeSaved(state.saved);

  state.selectedId = id;
  renderSavedList(
    el.savedList,
    state.saved,
    state.selectedId,
    el.savedStopStatus,
  );
  renderSearch();
  // void showDepartures();
}

function removeStop(id: number): void {
  state.saved = removeSaved(state.saved, id);

  // Var den borttagna vald? Välj då den första som är kvar, eller ingen.
  if (state.selectedId === id) {
    state.selectedId = state.saved[0]?.id ?? null;
  }

  renderSavedList(
    el.savedList,
    state.saved,
    state.selectedId,
    el.savedStopStatus,
  );
  renderSearch(); // sökträffen går tillbaka till "Spara"
}

// ---------- 5. Wiring – lyssna på vad användaren vill, anropa en action ----------

el.loadButton.addEventListener("click", () => void showDepartures());
el.searchButton.addEventListener("click", () => void search());
el.searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void search();
});
el.searchResults.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!(event.target instanceof HTMLFormElement)) return;
  saveStop(event.target);
});
el.savedList.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  // Närmaste knapp uppåt från det som klickades.
  const button = event.target.closest("button");
  if (button === null) return;

  const id = Number(button.dataset.stopId);
  if (!Number.isInteger(id)) return;

  if (button.dataset.action === "pick") pickStop(id);
  if (button.dataset.action === "remove") removeStop(id);
});

// ---------- 6. Start ----------

renderSavedList(
  el.savedList,
  state.saved,
  state.selectedId,
  el.savedStopStatus,
);
void showDepartures();
renderSearch();
