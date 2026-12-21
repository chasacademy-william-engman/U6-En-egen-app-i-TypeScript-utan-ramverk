// Gör om appens typer till element på sidan. Inget här hämtar, kontrollerar eller bestämmer. Det ritar bara.
//
// Filen tar emot ListItem, inte unknown. Den behöver inte fråga om titeln finns,
// för gränsen har redan lovat det.

import type { Stop, SavedStop, DepartureView, Verdict, Message } from "./types";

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
  savedStopStatus: HTMLElement,
): void {
  savedStopStatus.textContent =
    saved.length > 0 ? "" : "Inga sparade hållplatser.";
  listEl.replaceChildren(
    ...saved.map((stop) => savedToElement(stop, selectedId)),
  );
}

// ---------- Avgångar ----------

// Säger till TypeScript att alla fall är hanterade. Glöms ett fall bort blir det ett fel här.
function assertNever(value: never): never {
  throw new Error(`Oväntat värde: ${JSON.stringify(value)}`);
}

// 14:31
function formatTime(date: Date): string {
  return date.toLocaleTimeString("sv-SE", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Gammal tid överstruken: <s>14:36</s>
function struck(date: Date): HTMLElement {
  const s = document.createElement("s");
  s.textContent = formatTime(date);
  return s;
}

// Texten för varje omdöme.
const VERDICT_LABEL: Record<Verdict, string> = {
  hinner: "Hinner",
  spring: "Spring",
  missar: "Missar",
};

function departureToElement(
  departure: DepartureView,
  index: number,
): HTMLLIElement {
  const { status, verdict } = departure;

  const li = document.createElement("li");
  li.className = "departure";
  li.style.setProperty("--i", String(index)); // glider in en i taget
  li.dataset.verdict = verdict ?? "installd";

  const line = document.createElement("span");
  line.className = "departure__line";
  line.textContent = departure.line;

  const body = document.createElement("div");
  body.className = "departure__body";

  const destination = document.createElement("p");
  destination.className = "departure__destination";
  destination.textContent = departure.destination;

  const time = document.createElement("p");
  time.className = "departure__time";

  switch (status.kind) {
    case "onTime":
      time.append(formatTime(status.time));
      break;
    case "delayed": {
      const newTime = document.createElement("strong");
      newTime.textContent = formatTime(status.expected);
      time.append(
        struck(status.scheduled),
        " ",
        newTime,
        ` · försenad ${status.delayMinutes} min`,
      );
      break;
    }
    case "cancelled":
      time.append(struck(status.scheduled), " · avgången är inställd");
      break;
    default:
      assertNever(status);
  }

  const label = document.createElement("span");
  label.className = "departure__verdict";
  label.textContent = verdict === null ? "Inställd" : VERDICT_LABEL[verdict];

  body.append(destination, time);
  li.append(line, body, label);
  return li;
}

export function renderDepartures(
  listEl: HTMLElement,
  departures: DepartureView[],
): void {
  listEl.replaceChildren(...departures.map(departureToElement));
}

export function renderDeparturesHeader(
  heading: HTMLElement,
  meta: HTMLElement,
  stop: Pick<SavedStop, "name" | "walkMinutes"> | undefined,
  now: Date,
): void {
  heading.textContent =
    stop === undefined ? "Avgångar" : `Avgångar från ${stop.name}`;
  meta.textContent =
    stop === undefined
      ? ""
      : `Klockan ${formatTime(now)} · ${stop.walkMinutes} min gång`;
}

// ---------- Meddelanden ----------

// Ritar en ruta för laddar, fel, tomt eller varning. null tömmer platsen.
export function renderMessage(
  slot: HTMLElement,
  message: Message | null,
): void {
  if (message === null) {
    slot.replaceChildren();
    return;
  }

  const box = document.createElement("div");
  box.className = "message";
  box.dataset.kind = message.kind;
  // Fel läses upp direkt av skärmläsare, resten när det passar.
  box.setAttribute("role", message.kind === "error" ? "alert" : "status");

  if (message.kind === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "message__spinner";
    spinner.setAttribute("aria-hidden", "true");
    box.append(spinner);
  }

  const body = document.createElement("div");
  body.className = "message__body";

  const title = document.createElement("p");
  title.className = "message__title";
  title.textContent = message.title;

  const text = document.createElement("p");
  text.className = "message__text";
  text.textContent = message.text;

  body.append(title, text);
  box.append(body);

  if (message.kind === "error") {
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "load-button";
    retry.dataset.action = "retry";
    retry.textContent = "Försök igen";
    box.append(retry);
  }

  slot.replaceChildren(box);
}
