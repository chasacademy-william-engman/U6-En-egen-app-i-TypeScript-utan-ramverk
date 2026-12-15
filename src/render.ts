// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { Stop } from "./types";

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

function stopToElement(stop: Stop): HTMLLIElement {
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
  button.textContent = "Spara";

  form.append(name, label, button);
  li.append(form);
  return li;
}

export function renderSearchResults(
  listEl: HTMLElement,
  results: Stop[],
): void {
  listEl.replaceChildren(...results.map(stopToElement));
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
