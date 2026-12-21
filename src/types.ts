export type Verdict = "hinner" | "spring" | "missar";

export type ButtonState = "idle" | "loading" | "success" | "error";

// En hållplats från SL.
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
