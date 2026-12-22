# Hinner jag?

## Om appen

Detta är en app som låter användare söka på och spara en hållplats med sin gångtid. Gångtiden behövs för att appen ska kunna räkna ut om personen hinner, missar eller ska springa för att hinna med avgången.

**Publicerad:** https://chasacademy-william-engman.github.io/U6-En-egen-app-i-TypeScript-utan-ramverk/

För att köra appen lokalt behöver man klona ned appen från github och skriva: `npm install`-> `npm run dev`.

För att testa gränsen och felhantering kan man i slutet på URL:en lägga till: `?source=trasig` (trasig data) eller `?source=broken` (fel på hämtningen av datan).
För att testa localStorages felhantering kan man i Application-fliken välja localStorage och ändra dess data till fel värde, ta bort värden osv.

## Plan

Jag valde att göra **“Hinner jag?”** och skrev en plan vid start men skrev in i readme efterhand.

1. Söka upp hållplatser.
2. Spara hållplatser med gångtid i `localStorage`
3. Visa avgångar för en vald hållplats, med försenade och inställda
4. Räkna ut Hinner, Spring eller Missar
5. Lägen laddar, fel och tomt, och sedan publicera

Det som ändrades från den ursprungliga planen var att avgångarna först visade alla avgångar som SL skickade (135 stycken) och några som redan hade gått. Därför filtrerar appen nu bort gamla avgångar och visar max de 40 närmaste. Jag valde 40 då Slussen har många avgångar och en bra andel kan vara missade.

## Typerna i min app

### Datans väg

Först hämtar `showDepartures()` avgångsdata från SL med hjälp av hjälpfunktion `fetchJson` för hämtningen och `departuresUrl`. Svaret har typen `unknown` och därför kontrolleras det i `parse.ts`. Den kontrollerar att varje avgång och dess `line` är ett objekt (`isRecord`) och att det vi behöver är strängar, samt om tiden kan göras om till `Date`. Statusen byggs i `toStatus` med hjälp av typen `DepartureStatus`. Ut får vi `ParsedList<Departure>` och dess `items` sparas i `state.departures`, därefter räknar `getVerdict` i `verdict.ts` ut omdömet så att avgångarna blir `DepartureView`. Datan renderas senare i `renderDepartures` i `render.ts`.

Ett exempel på data som ser annorlunda ut i appen än från SL är statusen. SL har tre fält, `state`, `scheduled` och `expected`. För att veta om en avgång är sen måste man själv jämföra tiderna. I min app med `DepartureStatus` finns `onTime`, `delayed` och `cancelled` där den försenade redan har uträknad `delayMinutes`. Därför behöver `render.ts` nu bara en `switch` på `kind` utan att räkna ut tider eller känna till ord från SL.

### De sju delarna

#### 1. Egna typer

<!-- Länk, vad koden gör, varför du löste det så, och varför type och inte interface. -->

[types.ts](https://github.com/chasacademy-william-engman/U6-En-egen-app-i-TypeScript-utan-ramverk/blob/main/src/types.ts)

#### 2. Discriminated union med switch och assertNever

#### 3. Egen type guard

#### 4. import type

#### 5. Intersection

#### 6. Egen generisk funktion eller typ

#### 7. Utility types

### tsconfig.json

<!-- Tre inställningar. Vad gör var och en, och vad skulle hända utan den? -->

## Reflektion

### En bugg som TypeScript hittade

### En bugg jag hittade med DevTools

### Det här skulle jag göra annorlunda
