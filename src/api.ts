// Hämtar data utifrån. Filen vet inte vad datan innehåller, och lovar därför ingenting om den.
export const SITES_URL = "https://transport.integration.sl.se/v1/sites";

// Väljer adress utifrån ?source= i adressfältet.
export function urlFor(source: string | null, site: string): string {
  switch (source) {
    case "sl":
      // Riktiga avgångar från SL. Byt hållplats med ?site=
      return `https://transport.integration.sl.se/v1/sites/${encodeURIComponent(site)}/departures`;
    case "trasig":
      // Samma evenemang, men några av dem är trasiga. Bra för att testa din kontroll.
      return "/data/events-trasig.json";
    case "broken":
      // En fil som inte finns. Bra för att testa felläget.
      return "/data/finns-inte.json";
    default:
      return "/data/events.json";
  }
}

// Låtsas att nätet är långsamt, så att laddningsläget hinner synas.
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Svaret är unknown. TypeScript kan inte veta vad som kommer över nätet.
// Det är din kod som ska kontrollera svaret innan resten av appen använder det.
export async function fetchJson(
  url: string,
  latency: number,
): Promise<unknown> {
  await wait(latency);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  // Vites utvecklingsserver svarar med index.html när en fil saknas. Det är inte data.
  if (!response.headers.get("content-type")?.includes("json")) {
    throw new Error("svaret är inte JSON");
  }

  const data: unknown = await response.json();
  return data;
}
