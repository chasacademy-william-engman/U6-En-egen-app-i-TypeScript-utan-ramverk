# Hinner jag?

## Om appen

Detta är en app som låter användare söka på och spara en hållplats med sin gångtid. Gångtiden behövs för att appen ska kunna räkna ut om personen hinner, missar eller ska springa för att hinna med avgången.

**Publicerad:** https://chasacademy-william-engman.github.io/U6-En-egen-app-i-TypeScript-utan-ramverk/

För att köra appen lokalt behöver man klona ned appen från github och skriva: `npm install` -> `npm run dev`.

För att testa gränsen och felhantering kan man i slutet på URL:en lägga till: `?source=trasig` (trasig data) eller `?source=broken` (fel på hämtningen av datan).
För att testa felhantering för `localStorage` kan man i Application-fliken välja localStorage och ändra dess data till fel värde, ta bort värden osv.

## Plan

Jag valde att göra **“Hinner jag?”** och skrev en plan vid start men skrev in den i README:n i efterhand.

1. Söka upp hållplatser.
2. Spara hållplatser med gångtid i `localStorage`.
3. Visa avgångar för en vald hållplats, med försenade och inställda.
4. Räkna ut Hinner, Spring eller Missar.
5. Lägen laddar, fel och tomt, och sedan publicera.

Det som ändrades från den ursprungliga planen var att avgångarna först visade alla avgångar som SL skickade (135 stycken) och några som redan hade gått. Därför filtrerar appen nu bort gamla avgångar och visar max de 40 närmaste. Jag valde 40 då Slussen har många avgångar och en bra andel kan vara missade.

## Typerna i min app

### Datans väg

Först hämtar `showDepartures()` avgångsdata från SL med hjälp av hjälpfunktion `fetchJson` för hämtningen och `departuresUrl`. Svaret har typen `unknown` och därför kontrolleras det i `parse.ts`. Den kontrollerar att varje avgång och dess `line` är ett objekt (`isRecord`) och att det vi behöver är strängar, samt om tiden kan göras om till `Date`. Statusen byggs i `toStatus` med hjälp av typen `DepartureStatus`. Ut får vi `ParsedList<Departure>` och dess `items` sparas i `state.departures`, därefter räknar `getVerdict` i `verdict.ts` ut omdömet så att avgångarna blir `DepartureView`. Datan renderas senare i `renderDepartures` i `render.ts`.

Ett exempel på data som ser annorlunda ut i appen än från SL är statusen. SL har tre fält, `state`, `scheduled` och `expected`. För att veta om en avgång är sen måste man själv jämföra tiderna. I min app med `DepartureStatus` finns `onTime`, `delayed` och `cancelled` där den försenade redan har uträknad `delayMinutes`. Därför behöver `render.ts` nu bara en `switch` på `kind` utan att räkna ut tider eller känna till ord från SL.

### De sju delarna

#### 1. Egna typer

[`Stop`, `SavedStop`, `Departure` och `Verdict` i types.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/types.ts#L1-L30)

`Stop` beskriver en hållplats med dess `id` och `name` från `sites.json` och `Departure` beskriver vilken linje `line` det berör, dess destination `destination` och dess status, `status` av typen `DepartureStatus`. Jag valde `Stop` för att bara få ut `id` och `name` då sökningen inte behöver mer data. Jag valde `Departure` för att hålla koll på varje avgångs linje, destination och status som t.ex. `onTime` som ska synas i listan för varje sparad hållplats. Jag valde `type` och inte `interface` för att jag blandar objekt med unioner (`|`) och för att det ska vara konsekvent.

#### 2. Discriminated union med switch och assertNever

[`DepartureStatus` i types.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/types.ts#L21-L24), som byggs i [`toStatus` i parse.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/parse.ts#L101-L115) och ritas med [`switch` och `assertNever` i render.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/render.ts#L156-L176)

`DepartureStatus` har tre varianter `onTime`, `delayed` och `cancelled` som skiljs åt av fältet `kind` och byggs i `toStatus` i `parse.ts` av `state`, `scheduled` och `expected`. I `render.ts` väljer en `switch` hur tiden ritas: vanlig tid, överstruket med en ny tid eller "avgången är inställd". `assertNever` kan bara anropas med något av typen `never` och det är `status` bara om alla tre fallen redan är hanterade. Om någon lägger till en fjärde variant i `DepartureStatus` men glömmer att rita den, blir det ett typfel i `render.ts`.

#### 3. Egen type guard

[`isRecord` i parse.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/parse.ts#L69-L71)

`isRecord` kontrollerar att ett värde är ett objekt och inte `null` som måste kontrolleras för att `typeof null` också ger `"object"`. Den returnerar `value is Record<string, unknown>` vilket är vad som gör funktionen till en type guard så TypeScript efter `if (isRecord(x))` vet att `x` är ett objekt där varje fält är `unknown`. Den används i `parseDeparture` där varje avgång och dess `line` kontrolleras och i `parseDepartures` där hela svaret från SL kontrolleras. Ett `unknown` får man inte läsa något från så `raw.destination` ger ett typfel men med `isRecord` får man läsa det, dock så kräver fälten extra kontroller med `typeof`.

#### 4. import type

[`import type` i render.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/render.ts#L1)

Alla filer importerar typerna från `types.ts` med `import type` som säger att importen **bara** innehåller typer t.ex. `Stop` och `SavedStop`. Importraden finns medan man skriver koden och tas bort när TypeScript blir JavaScript. `verbatimModuleSyntax` är påslaget i min `tsconfig.json` vilket gör att den kräver att typerna importeras med `import type` annars blir det fel. Det gör det även tydligt för den som läser vad som är typer och vad som är riktig kod och i `main.ts` kan man tydligt se att funktioner importeras med `import` och typerna med `import type`.

#### 5. Intersection

[`SavedStop`](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/types.ts#L11-L14) och [`DepartureView`](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/types.ts#L32-L35) i types.ts

`SavedStop` är `Stop & { walkMinutes: number }` alltså allt som finns i en `Stop` plus gångtiden. På samma sätt är `DepartureView` `Departure & { verdict: Verdict | null }`. Varken gångtiden eller omdömet kommer från SL utan **användaren** skriver själv gångtiden och omdömet räknar appen ut i `getVerdict`. Jag använde `&` för att slippa skriva `id` och `name` en gång till i `SavedStop` och skulle jag ändra `Stop` senare följer ändringarna automatiskt med så de två typerna inte kan glida isär.

#### 6. Egen generisk funktion eller typ

[`parseList<T>` i parse.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/parse.ts#L10-L30) och [`ParsedList<T>` i types.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/types.ts#L16-L19)

`parseList<T>` går igenom en lista som är `unknown` och kontrollerar varje rad med en funktion den får som argument. Är datan en lista returneras `ParsedList<T>` med `items` och `skipped` och är den inte en lista returneras `null`. Jag använder den i `parseStops` med `Stop`, `parseSavedStops` med `SavedStop` och i `parseDepartures` med `Departure`. `T` står för "typen på en rad" och TypeScript räknar ut vad `T` är från kontrollfunktionen som man skickar in t.ex. med `parseStop` blir `T` en `Stop`, utan `parseList` hade man haft tre nästan likadana loopar och hittar man ett fel hade man behövt ändra i alla.

#### 7. Utility types

[`Record<Verdict, string>`](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/render.ts#L125-L129) och [`Pick<SavedStop, "name" | "walkMinutes">`](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/f6ffedbe4c622099de5ac1a8dd8d5f6ea78d7820/src/render.ts#L194-L208) i render.ts

`Record<Verdict, string>` i `render.ts` är objektet `VERDICT_LABEL` med texten för varje omdöme: `hinner` blir "Hinner" osv. `Record` kräver att **varje** värde i `Verdict` har en text och saknas en text eller lägger någon till ett nytt omdöme utan att ge det en text blir det ett typfel. `Pick<SavedStop, "name" | "walkMinutes">` är parametertypen i `renderDeparturesHeader` som bara plockar `name` och `walkMinutes` ur `SavedStop`, vilket visar att funktionen bara behöver de två fälten till rubriken och klockan och `Pick` gör att den inte kan använda något annat.

### tsconfig.json

1. `strict` gör att TypeScript blir extra strikt när det gäller tydlighet med sina typer. Utan den så släpper TypeScript igenom slarvfel och gissningar vilket gör att buggar inte upptäcks förrän programmet kraschar. Den gör till exempel att `null` och `undefined` i min kod `state.saved.find(...)` måste hanteras och att ett värde inte kan bli `any`.
2. `noUnusedLocals` är en regel i TypeScript som ger ett fel om man skapar en variabel, funktion eller import som man sedan glömmer använda. Koden fungerar utan den men man riskerar att fylla filerna med onödig kod som bara tar plats och gör det svårare att läsa. Till exempel i min kod så flaggade den för `clearDepartures` som aldrig anropades och det visade att listan inte tömdes när man bytte hållplats.
3. `verbatimModuleSyntax` är en regel i TypeScript som tvingar en att tydligt skriva ut `type` när man importerar eller exporterar rena typer. Utan den så försöker kompilatorn själv lista ut vilka importer som bara är typer och raderar dem automatiskt när koden görs om till JavaScript.

## Reflektion

### En bugg som TypeScript hittade

När jag i `renderSearch` skrev `searchState.results > 0` alltså en lista jämförd med ett tal fick jag felet _Operator '>' cannot be applied to types 'Stop[]' and 'number'_. Jag var då tvungen att lägga till `.length` och i JavaScript hade detta alltid blivit falskt utan att något syntes.

### En bugg jag hittade med DevTools

När jag klickade snabbt mellan två hållplatser visades avgångarna för fel hållplats. I **Network**-fliken med `?latency=3000` såg jag att svaren kom i en annan ordning än jag klickade. Jag löste det med kontrollen `if (state.selectedId !== id) return;` efter `await` som ignorerar gamla svar.

### Det här skulle jag göra annorlunda

Nästa gång skulle jag göra tydligare funktionsnamn eftersom nu skiljer sig vissa funktioner t.ex. `parseStop` och `parseStops` med en bokstav som gör olika saker. Jag märkte det när jag förklarade `parseList` i README:n och jag skulle i stället ha skrivit namn som säger vad som är skillnaden. Till exempel `parseDepartureRow` och `parseDeparturesResponse`.
