// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { Stop, SavedStop } from "./types";

// ---------- Exemplet ----------

function itemToElement(item: Stop, index: number): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "event";
  // --i är radens plats i listan. style.css använder den för att låta raderna glida in en i taget.
  li.style.setProperty("--i", String(index));

  const body = document.createElement("div");
  body.className = "event__body";

  const title = document.createElement("h2");
  title.className = "event__title";
  // textContent, inte innerHTML: texten kommer utifrån och ska aldrig tolkas som HTML.
  title.textContent = item.name;

  body.append(title);
  li.append(body);
  return li;
}

function stopToElement(
  stop: Stop,
  saved: SavedStop | undefined,
): HTMLLIElement {
  const li = document.createElement("li");

  const form = document.createElement("form");
  form.className = "search-result";
  form.dataset.stopId = String(stop.id);

  const name = document.createElement("span");
  name.className = "search-result__name";
  name.textContent = stop.name;

  const label = document.createElement("label");
  label.className = "search-result__walk";

  const minutes = document.createElement("input");
  minutes.className = "search-result__minutes";
  minutes.type = "number";
  minutes.name = "minutes";
  minutes.min = "1";
  minutes.max = "60";
  minutes.placeholder = "–";
  minutes.required = true;

  label.append("Gångtid ", minutes, " min");

  const button = document.createElement("button");
  button.className = "button-outline";
  button.type = "submit";

  if (saved === undefined) {
    button.textContent = "Spara";
  } else {
    // Redan sparad: visa det, och fyll i gångtiden som sparades.
    button.textContent = "Sparad";
    button.dataset.state = "success";
    minutes.value = String(saved.walkMinutes);
  }

  form.append(name, label, button);
  li.append(form);
  return li;
}

export function renderSearchResults(
  listEl: HTMLElement,
  results: Stop[],
  saved: SavedStop[],
): void {
  listEl.replaceChildren(
    ...results.map((stop) =>
      stopToElement(
        stop,
        saved.find((s) => s.id === stop.id),
      ),
    ),
  );
}

function savedToElement(
  stop: SavedStop,
  selectedId: number | null,
): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "saved-stop";

  const pick = document.createElement("button");
  pick.type = "button";
  pick.textContent = `${stop.name} · ${stop.walkMinutes} min`;
  pick.dataset.action = "pick";
  pick.dataset.stopId = String(stop.id);
  pick.setAttribute("aria-pressed", String(stop.id === selectedId));

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "×";
  remove.dataset.action = "remove";
  remove.dataset.stopId = String(stop.id);
  remove.setAttribute("aria-label", `Ta bort ${stop.name}`);

  li.append(pick, remove);
  return li;
}

export function renderSavedList(
  listEl: HTMLElement,
  saved: SavedStop[],
  selectedId: number | null,
): void {
  listEl.replaceChildren(
    ...saved.map((stop) => savedToElement(stop, selectedId)),
  );
}

export function renderList(listEl: HTMLElement, items: Stop[]): void {
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "events__empty";
    empty.textContent = "Inget att visa.";
    listEl.replaceChildren(empty);
    return;
  }

  listEl.replaceChildren(...items.map(itemToElement));
}
