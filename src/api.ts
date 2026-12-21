// Hämtar data utifrån. Filen vet inte vad datan innehåller, och lovar därför ingenting om den.
const SL_URL = "https://transport.integration.sl.se/v1";
const DATA_URL = `${import.meta.env.BASE_URL}data`;
export const SITES_URL = `${DATA_URL}/sites.json`;

// Avgångar från en hållplats. ?source=broken: hämtar en fil som inte finns och ?source=trasig: hämtar trasig data för att testa fellägena.
export function departuresUrl(siteId: number, source: string | null): string {
  switch (source) {
    case "trasig":
      // Tre hela avgångar och fyra trasiga, för att testa gränsen.
      return `${DATA_URL}/departures-trasig.json`;
    case "broken":
      return `${DATA_URL}/finns-inte.json`;
    default:
      return `${SL_URL}/sites/${siteId}/departures`;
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
