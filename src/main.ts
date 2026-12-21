import { fetchJson, departuresUrl, SITES_URL } from "./api";
import { parseSavedStops, parseStops, parseDepartures } from "./parse";
import {
  renderSearchResults,
  renderSavedList,
  renderDepartures,
  renderDeparturesHeader,
  renderMessage,
} from "./render";
import { findStops } from "./search";
import type {
  Stop,
  SavedStop,
  Departure,
  DepartureView,
  ButtonState,
} from "./types";
import { writeSaved, readSaved, removeSaved } from "./storage";
import { getVerdict, upcoming } from "./verdict";
import "./style.css";

// Hur långsamt nätet låtsas vara: ?latency=1500 (millisekunder, standard 800)
// Avgångar från en hållplats.
// ?source=broken: hämtar en fil som inte finns.
// ?source=trasig: hämtar trasig data.
const params = new URLSearchParams(location.search);
const source = params.get("source");
const latency = Number(params.get("latency") ?? 800);

// ---------- 1. el – alla delar av sidan som vi uppdaterar ----------

function find(selector: string): HTMLElement {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLElement))
    throw new Error(`Hittar inte ${selector} i index.html`);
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
    throw new Error(`${selector} är inte ett inmatningsfält`);
  return found;
}

const el = {
  loadButton: findButton("#load-button"),
  loadLabel: find(".load-button__label"),
  searchButton: findButton("#search-button"),
  searchForm: find("#search-form"),
  searchInput: findInput("#search-bar"),
  searchLabel: find(".search-button__label"),
  searchResults: find("#search-results"),
  savedMessage: find("#saved-message"),
  searchStatus: find("#search-status"),
  savedList: find("#saved-list"),
  savedStopStatus: find("#saved-stops-status"),
  status: find("#status"),
  departures: find("#list"),
  departuresMessage: find("#departures-message"),
  departuresHeading: find("#departures-heading"),
  departuresMeta: find("#departures-meta"),
};

// ---------- 2. state – allt appen vet just nu ----------

// state innehåller bara appens egna typer, aldrig unknown.
const savedResult = parseSavedStops(readSaved());
const savedStops = savedResult.items;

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

  el.searchStatus.textContent = count === 0 ? "" : `${count} ${word} hittades.`;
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

// Tar bort avgångarna för den förra hållplatsen, så att inget gammalt syns medan nya laddas.
function clearDepartures(): void {
  state.departures = [];
  renderDepartures(el.departures, []);
  el.status.textContent = "";

  const stop = state.saved.find((s) => s.id === state.selectedId);
  renderDeparturesHeader(
    el.departuresHeading,
    el.departuresMeta,
    stop,
    new Date(),
  );
}

const MAX_DEPARTURES = 40;

// Räknar ut omdömet för varje avgång och ritar listan med rubrik och klocka.
function renderDepartureList(): void {
  const stop = state.saved.find((s) => s.id === state.selectedId);
  const now = new Date();

  const views: DepartureView[] =
    stop === undefined
      ? []
      : upcoming(state.departures, now, MAX_DEPARTURES).map((departure) => ({
          ...departure,
          verdict: getVerdict(departure, stop.walkMinutes, now),
        }));

  renderDeparturesHeader(el.departuresHeading, el.departuresMeta, stop, now);
  renderDepartures(el.departures, views);
  const skipped =
    state.skipped > 0 ? ` ${state.skipped} avgångar kunde inte läsas.` : "";
  el.status.textContent =
    views.length === 0 ? "" : `Visar ${views.length} avgångar.${skipped}`;

  // Tomläget, eller ta bort laddarrutan när det finns avgångar.
  if (stop !== undefined && views.length === 0) {
    renderMessage(el.departuresMessage, {
      kind: "empty",
      title: "Inga avgångar just nu",
      text: `Det går inga avgångar från ${stop.name} den närmaste tiden.`,
    });
  } else {
    renderMessage(el.departuresMessage, null);
  }
}

// Hela vägen, i tre rader: hämta utifrån, gå över gränsen, spara i state.
async function showDepartures(): Promise<void> {
  const id = state.selectedId; // vilken hållplats den här hämtningen gäller
  if (id === null) {
    // Ingen hållplats vald: töm listan och säg vad man kan göra.
    clearDepartures();
    renderMessage(el.departuresMessage, {
      kind: "empty",
      title: "Ingen hållplats vald",
      text: "Sök upp och spara en hållplats för att se dess avgångar.",
    });
    return;
  }

  const stop = state.saved.find((s) => s.id === id);
  renderDeparturesHeader(
    el.departuresHeading,
    el.departuresMeta,
    stop,
    new Date(),
  );

  renderMessage(el.departuresMessage, {
    kind: "loading",
    title: "Laddar",
    text: "Hämtar avgångar …",
  });

  setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "loading");

  try {
    const data = await fetchJson(departuresUrl(id, source), latency);

    if (state.selectedId !== id) return;

    const parsed = parseDepartures(data);
    state.departures = parsed.items;
    state.skipped = parsed.skipped;

    renderDepartureList();

    setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "success");
  } catch (error) {
    if (state.selectedId !== id) return;

    // Det som kastas är också unknown.
    const message = error instanceof Error ? error.message : String(error);

    setButtonState(el.loadButton, el.loadLabel, BUTTON_LABEL, "idle");
    renderMessage(el.departuresMessage, {
      kind: "error",
      title: "Något gick fel",
      text: `Kunde inte hämta avgångar (${message}). Kontrollera nätet och försök igen.`,
    });
    el.status.textContent = "";
  }
}

const SEARCH_BUTTON_LABEL: Record<ButtonState, string> = {
  idle: "Sök",
  loading: "Söker",
  success: "Klart!",
  error: "Försök igen",
};

async function search(): Promise<void> {
  const searchButton = el.searchButton;
  const searchLabel = el.searchLabel;
  const query = el.searchInput.value;

  setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "loading");

  try {
    if (searchState.allStops.length === 0) {
      el.searchStatus.textContent = "Hämtar hållplatser …";
      const data = await fetchJson(SITES_URL, latency);
      const parsed = parseStops(data);
      searchState.allStops = parsed.items;
    }

    searchState.results = findStops(searchState.allStops, query);
    renderSearch();
    if (searchState.results.length === 0) {
      el.searchStatus.textContent = `Inga hållplatser matchar "${query.trim()}".`;
    }

    setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "idle");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setButtonState(searchButton, searchLabel, SEARCH_BUTTON_LABEL, "error");
    el.searchStatus.textContent = `Kunde inte hämta hållplatser (${message}).`;
  }
}

function pickStop(id: number): void {
  if (id === state.selectedId) return;

  state.selectedId = id;
  renderSavedList(
    el.savedList,
    state.saved,
    state.selectedId,
    el.savedStopStatus,
  );
  clearDepartures();
  void showDepartures(); // senare: hämta avgångar för den valda
}

function saveStop(form: HTMLFormElement): void {
  const id = Number(form.dataset.stopId);
  const walkMinutes = Number(new FormData(form).get("minutes"));

  const stop = searchState.results.find((s) => s.id === id);
  if (stop === undefined || !Number.isInteger(walkMinutes) || walkMinutes < 1)
    return;

  // Redan sparad med samma gångtid: bara välj den. pickStop gör inget om den redan är vald.
  const existing = state.saved.find((s) => s.id === id);
  if (existing !== undefined && existing.walkMinutes === walkMinutes) {
    pickStop(id);
    return;
  }

  const saved: SavedStop = { ...stop, walkMinutes };

  state.saved = [...state.saved.filter((stop) => stop.id !== id), saved];
  writeSaved(state.saved);

  renderMessage(el.savedMessage, null); // varningen för hållplatser försvinner

  const wasSelected = state.selectedId === id;

  state.selectedId = id;
  renderSavedList(
    el.savedList,
    state.saved,
    state.selectedId,
    el.savedStopStatus,
  );
  renderSearch();

  if (wasSelected) {
    // Bara gångtiden ändrades: räkna om omdömena, inget nytt anrop till SL.
    renderDepartureList();
  } else {
    clearDepartures();
    void showDepartures();
  }
}

function removeStop(id: number): void {
  state.saved = removeSaved(state.saved, id);
  renderMessage(el.savedMessage, null); // varningen för hållplatser försvinner

  // Var den borttagna vald? Välj då den första som är kvar, eller ingen.
  if (state.selectedId === id) {
    state.selectedId = state.saved[0]?.id ?? null;
    clearDepartures();
    renderMessage(el.departuresMessage, null);
    void showDepartures();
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
el.departuresMessage.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("button");
  if (button?.dataset.action === "retry") void showDepartures();
});

// ---------- 6. Start ----------

if (savedResult.skipped > 0) {
  writeSaved(savedStops); // spara bara det som gick att läsa
  renderMessage(el.savedMessage, {
    kind: "warning",
    title: "Sparad data kunde inte läsas",
    text: "Några sparade hållplatser såg konstiga ut och har tagits bort.",
  });
}

renderSavedList(
  el.savedList,
  state.saved,
  state.selectedId,
  el.savedStopStatus,
);
void showDepartures();
