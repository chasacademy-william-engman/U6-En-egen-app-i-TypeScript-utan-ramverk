# U06 – En egen app i TypeScript

| Form | Start | Inlämning | Betyg |
|---|---|---|---|
| Individuell uppgift | Torsdag 10 december | Söndag 3 januari, på Canvas | G eller VG |

## Kort sagt

- Du bygger en liten app i TypeScript, utan ramverk, på egen hand.
- Du väljer en av två appar. Varje app ska kunna tre saker.
- Du börjar från ett startrepo där ett litet exempel redan fungerar.
- Du publicerar appen på nätet och skriver en README om din kod.
- Du lämnar in två länkar på Canvas: repot och den publicerade appen.

Uppgiften prövar två kursmål. **Mål 4**: du kan redogöra för TypeScript. **Mål 9**: du kan självständigt driva en app från struktur till leverans.

**Fastnar du?** Fråga tidigt, i handledningen eller i Slack. Det är en del av arbetet att fråga, och ingen fråga är för liten.

## 1. Idén: en gräns runt appen

TypeScript kan inte veta vad som kommer över nätet. Typerna finns bara medan du skriver koden. När appen körs är de borta.

Därför har appen en gräns. All data utifrån passerar den en gång:

```
utifrån                    gränsen                    appen
fetch, localStorage   →    parse.ts              →    dina moduler
unknown                    kontrollerar               litar på typerna i types.ts
                           och översätter
```

- **Utifrån** vet ingen vad datan innehåller. Den har typen `unknown`.
- **Gränsen** kontrollerar att datan ser ut som den ska. Sedan översätter den datan till appens egna typer.
- **Appen** använder bara sina egna typer. Den behöver inte kontrollera något en gång till.

Appens typer är inte en kopia av datan utifrån. De säger vad appen menar:

| I datan utifrån | I din app |
|---|---|
| Ett evenemang har `price: 0` när det är gratis och `soldOut: true` när det är fullbokat. | Ett pris som är gratis, ett belopp eller fullbokat. |
| En avgång har `scheduled`, `expected` och `state`. | En avgång som går i tid, är sen eller är inställd. |

Börja därför alltid med typerna, och bygg resten av appen runt dem.

## 2. Välj app

Du väljer en av två appar. Båda hämtar data, sparar något i webbläsaren och räknar fram något åt användaren.

Appen ska vara liten. Det är typerna och vägen till en publicerad app som bedöms, inte antalet funktioner.

### Hinner jag?

En app för den som pendlar. Appen visar nästa avgångar från dina hållplatser och säger vilka du hinner med.

Datan kommer från SL:s öppna API. Det svarar direkt i webbläsaren, utan nyckel.

Appen ska:

1. Låta användaren söka upp en hållplats på namn och spara den, tillsammans med gångtiden dit i minuter. Det sparade ligger i `localStorage` och finns kvar efter omladdning.
2. Visa nästa avgångar för en sparad hållplats: linje, destination och tid. Det syns om en avgång är försenad eller inställd.
3. Säga för varje avgång om användaren hinner: **Hinner**, **Spring** eller **Missar**. Appen räknar fram det från avgångens tid, klockan just nu och gångtiden.

### Min vecka

En app för att planera veckan. Du ser veckans evenemang, sparar dem du vill gå på och ser om de krockar.

Datan är en JSON-fil i startrepot. Appen hämtar filen med `fetch`, precis som från ett API. Du känner igen evenemangen från workshopen i vecka 44.

Appen ska:

1. Visa evenemangen: titel, tid och pris. Det syns om ett evenemang är gratis eller fullbokat.
2. Låta användaren spara evenemang till sin vecka och ta bort dem igen. Det sparade ligger i `localStorage` och finns kvar efter omladdning.
3. Visa användarens vecka i tidsordning och varna när två sparade evenemang krockar i tid. Vissa evenemang saknar sluttid. Du bestämmer hur appen hanterar det.

### Gäller båda apparna

Appen visar tydligt när den laddar, när något gick fel och när det inte finns något att visa.

### Vill du göra mer?

Det här är frivilligt. Det krävs varken för G eller VG. Bygg de tre sakerna först.

- **Hinner jag?** Filtrera avgångarna på trafikslag eller linje, uppdatera dem automatiskt, visa störningar eller dölj avgångar som användaren ändå missar.
- **Min vecka.** Filtrera på kategori, visa vad veckan kostar, ladda ner veckan som en kalenderfil (`.ics`) eller låt användaren skriva en anteckning till ett evenemang.

## 3. Kom igång

### Startrepot

Du börjar från ett startrepo. Det är Händer i veckan från workshopen i vecka 44, flyttad till Vite och TypeScript. Ordningen i `main.ts` känner du igen: `el`, `state`, actions och wiring.

I startrepot finns ett enda litet exempel som går hela vägen: appen hämtar evenemangen, tar med id och titel, och ritar titlarna som en lista. Exemplet visar vägen. Du bygger resten.

Två filer är viktigast:

- `src/types.ts` har appens egna typer.
- `src/parse.ts` är gränsen.

Du får ändra, flytta och ta bort allt i startrepot, även exemplet.

### De första stegen

1. **Skapa ditt repo.** Gå till [startrepot](https://github.com/andreasjosef/u06-starter) och tryck på **Use this template**. Klona din kopia och kör `npm install` och `npm run dev`.
2. **Följ exemplet.** Tryck på knappen i appen. Läs sedan de fem filerna i den ordning som README:n i startrepot anger. Följ typen `ListItem` från gränsen till sidan.
3. **Välj app och titta på datan.** Öppna Network-fliken i DevTools och se vad som kommer tillbaka. README:n i startrepot beskriver datan för båda apparna.
4. **Gör exemplet till ditt.** Byt ut `ListItem` i `types.ts` mot din första egna typ: vad är ett evenemang eller en avgång i din app? Kompilatorn visar vad som måste följa med i `parse.ts` och `render.ts`.
5. **Skriv planen** i README:n: vilken app du har valt, och tre till fem steg du tänker bygga den i.
6. **Publicera** redan nu, till exempel på Netlify eller GitHub Pages. Då vet du att det fungerar.

### Sedan: ett steg i taget

- Börja varje steg i `types.ts`. Ändra typen först, och låt kompilatorn visa vad som inte längre stämmer.
- Rätta felen ett i taget.
- Gör en commit när något fungerar. Historiken ska visa hur appen växte fram.
- Planen får ändras. Skriv då i README:n vad som ändrades och varför.

### AI-verktyg

Du får använda AI-verktyg som stöd. Tre saker gäller:

- Du ansvarar för all kod du lämnar in, och du ska kunna förklara varje rad.
- Läraren kan be dig förklara delar av koden muntligt, i samband med redovisningen måndag 4 januari.
- Texten i README:n skriver du själv.

## 4. Krav för G

Använd listan som en checklista innan du lämnar in.

### Appen

- Appen gör de tre sakerna under den app du valde, och det som gäller båda apparna.
- Appen är publicerad på nätet.
- Historiken visar att du har arbetat stegvis över flera dagar.

### Verktygen

- `strict` är påslaget i `tsconfig.json`.
- `npm run check` går igenom utan fel. Kommandot kör typkontrollen och ESLint.
- Koden innehåller ingen `any`.
- Inga bibliotek eller ramverk körs i webbläsaren. Verktyg som Vite, TypeScript, ESLint och Prettier går bra. Kontrollerna av data skriver du för hand, utan Zod.

### Gränsen

- Appens egna typer ligger i `src/types.ts`. Andra filer importerar dem därifrån.
- Allt som kommer utifrån går genom `src/parse.ts` innan det används. Det gäller både den hämtade datan och det som läses från `localStorage`.
- `state` innehåller bara appens egna typer, aldrig `unknown`.
- Logiken ligger i egna moduler, skild från koden som ritar sidan.

### TypeScript i koden

Fyra delar av TypeScript ska finnas i din app, på ett ställe där de gör nytta:

| | Det här ska finnas | Till exempel |
|---|---|---|
| 1 | Egna typer för appens data, med `type` eller `interface` | Ett evenemang, en avgång eller en sparad hållplats |
| 2 | En discriminated union med `switch` och `assertNever`, som gränsen bygger av datan utifrån | Priset i Min vecka, eller avgångens status i Hinner jag? |
| 3 | Minst en egen type guard för ett värde av typen `unknown` | Kontrollen av ett evenemang i `parse.ts` |
| 4 | `import type` där bara typer importeras | Importerna från `types.ts` |

Tre delar till ska du kunna förklara i README:n. I koden krävs de bara för VG:

| | Förklaras i README:n | Till exempel |
|---|---|---|
| 5 | En intersection (`&`) | Den hämtade datan ihop med det användaren har sparat |
| 6 | En egen generisk funktion eller typ, som används på minst två ställen med olika typer | En funktion som läser från `localStorage` och kontrollerar det den hittar |
| 7 | Minst två utility types | `Pick`, `Omit`, `Partial`, `Record` eller `Readonly` |

Exemplet som redan står i startrepot räknas inte. Det du visar upp ska vara ditt eget.

### README:n

- README:n har de fyra delarna i avsnitt 5.
- Förklaringarna är rätt och skrivna med egna ord.
- Det som finns i din kod förklarar du utifrån din kod, inte utifrån TypeScript i allmänhet.

## 5. README:n

Koden visar att du kan använda TypeScript. README:n visar att du kan redogöra för det, och det är vad mål 4 frågar efter.

Använd de här rubrikerna:

```markdown
# Appens namn

## Om appen
## Plan
## Typerna i min app
### Datans väg
### De sju delarna
### tsconfig.json
## Reflektion
```

**Om appen.** Vad appen är, en länk till den publicerade versionen och hur man kör den.

**Plan.** Planen du skrev i början, och vad som ändrades på vägen.

**Typerna i min app.** Den viktigaste delen. Den har tre avsnitt:

- **Datans väg.** Fem till åtta meningar om vad som händer från att datan hämtas tills den syns på sidan. Vilken typ har den i varje steg? Var kontrolleras den? Ge ett exempel på något som ser annorlunda ut i din app än i datan utifrån, och förklara varför.
- **De sju delarna.** Två till fyra meningar om var och en av de sju delarna i avsnitt 4.
  - Del 1–4: länka till stället i koden. Förklara vad koden gör och varför du löste det så. För del 1 förklarar du också varför du valde `type` eller `interface`.
  - Del 5–7: finns delen i din kod gör du likadant. Annars skriver du ett kort eget exempel, och förklarar vad delen gör och var i din app den hade kunnat göra nytta.
- **tsconfig.json.** Välj tre inställningar. Vad gör varje inställning, och vad skulle hända utan den?

**Reflektion.** Tre saker:

- En bugg som TypeScript hittade åt dig.
- En bugg som du hittade med DevTools, och hur du gick till väga.
- En sak du skulle göra annorlunda nästa gång.

## 6. Krav för VG

Du uppfyller allt för G, och dessutom de här tre punkterna. VG handlar om kvalitet, inte om omfång. En liten app som uppfyller punkterna ger VG.

1. **Alla sju delarna finns i koden.** Appen har också en intersection, en egen generisk funktion eller typ och minst två utility types, på ställen där de gör nytta. README:n länkar dit.
2. **Inga genvägar förbi typsystemet.** Koden använder varken `as` (utom `as const`) eller `!`. Typen bevisas i stället med narrowing eller en type guard.
3. **Gränsen håller.** Appen fungerar även när datan innehåller något oväntat, när nätet saknas och när någon har ändrat det sparade i DevTools. Användaren får veta vad som hände. I Min vecka kan du testa med `?source=trasig`.

## 7. Inlämning och bedömning

Du lämnar in två länkar på Canvas, senast söndag 3 januari:

1. Ditt repo på GitHub.
2. Den publicerade appen.

Så sätts betyget:

- **G på mål 4:** de fyra delarna finns i koden, och README:n förklarar datans väg, de sju delarna och tre inställningar i `tsconfig.json`.
- **G på mål 9:** appen är publicerad och uppfyller resten av kraven i avsnitt 4.
- **VG på mål 9:** du uppfyller G och de tre punkterna i avsnitt 6.

## 8. Tider

| När | Vad |
|---|---|
| Torsdag 10 december, 13.00–16.30 | Start, med handledning på plats. Eftermiddagen är i första hand till för u05. När u05 är klar börjar du med u06 och gör de första stegen i avsnitt 3. |
| Vecka 51 | Föreläsningar om arkitektur. U07 startar på torsdagen och bygger vidare på det du gör här. |
| Vecka 52 och 53 | Självstudier, med handledning på distans. |
| Söndag 3 januari | Inlämning på Canvas. |
| Måndag 4 januari | Redovisning av u07. Läraren kan då be dig förklara delar av koden i u06 muntligt. |

Ett råd: försök bli så gott som klar med u06 före jul. Koden i u07 ska vara klar lördag 2 januari, dagen före inlämningen här.
