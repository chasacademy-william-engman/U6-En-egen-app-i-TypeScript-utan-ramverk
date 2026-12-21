// Appens egna typer. Det här är appens språk.
//
// Börja här. Innan du skriver någon annan kod: vilka saker finns i din app, och vad vet appen om dem?
//
// Skriv typerna så som DIN app vill prata om sina saker, inte så som datan råkar se ut utifrån.
// Datan utifrån är någon annans språk. Några frågor att börja med:
//
//   Min vecka     I datan betyder price: 0 gratis, och soldOut: true att det inte går att boka.
//                 Två fält som tillsammans säger en sak. Vad vill din app kalla den saken?
//
//   Hinner jag?   I datan finns scheduled, expected och state.
//                 Det din app vill veta är: går den i tid, är den sen eller är den inställd?
//
//   Båda          Vilka lägen kan appen vara i? Vad vet den i varje läge, och vad vet den inte?
//                 Vad sparar användaren, och hur hänger det ihop med det som hämtas?
//
// Alla andra filer importerar sina typer härifrån, med import type.
// När du ändrar en typ här visar kompilatorn varje ställe som måste följa med.

// ---------- Exemplet ----------
//
// Startrepot innehåller ett enda litet exempel som går hela vägen från datan till sidan.
// Det tar bara med id och titel. Följ ListItem genom parse.ts, main.ts och render.ts,
// och byt sedan ut exemplet mot dina egna typer.

export type Verdict = "hinner" | "spring" | "missar";

export type ButtonState = "idle" | "loading" | "success" | "error";

// En rad i listan.
export type Stop = {
  id: number;
  name: string;
};

export type SavedStop = Stop & {
  walkMinutes: number;
};

// Det gränsen lämnar tillbaka: raderna som gick att använda, och hur många som inte gick.
export type ParsedList<T> = {
  items: T[];
  skipped: number;
};

export type DepartureStatus =
  | { kind: "onTime"; time: Date }
  | { kind: "delayed"; scheduled: Date; expected: Date; delayMinutes: number }
  | { kind: "cancelled"; scheduled: Date };

export type Departure = {
  line: string;
  destination: string;
  status: DepartureStatus;
};

export type DepartureView = Departure & {
  verdict: Verdict | null;
};

export type MessageKind = "loading" | "error" | "empty" | "warning";

export type Message = {
  kind: MessageKind;
  title: string;
  text: string;
};
