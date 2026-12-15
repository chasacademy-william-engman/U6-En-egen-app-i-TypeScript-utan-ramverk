# U06 – startrepo

Startpunkten för den individuella uppgiften u06: en egen app i TypeScript utan ramverk.

**Uppgiften står i [docs/uppgift.md](docs/uppgift.md). Läs den först.**

> Den här README:n beskriver startrepot. När du har kommit igång skriver du om den till din egen. Uppgiften säger vad den ska innehålla.

## Kom igång

1. Tryck på **Use this template** här på GitHub och skapa ett eget repo. Du får en kopia med en egen och tom historik.
2. Klona ditt repo och kör:

   ```bash
   npm install
   npm run dev
   ```

3. Öppna adressen som skrivs ut och tryck på knappen. Du ser en lista med titlar.

| Kommando | Vad det gör |
|---|---|
| `npm run dev` | Startar appen med Vite. |
| `npm run check` | Kör typkontrollen (`tsc`) och ESLint. Ska gå igenom utan fel när du lämnar in. |
| `npm run build` | Bygger appen till `dist/`. Det är den mappen du publicerar. |

## Vad du har fått

Det här är Händer i veckan från workshopen i vecka 44, flyttad till Vite och TypeScript. Ordningen i `main.ts` är densamma: `el`, `state`, actions och wiring. Knappen har sina lägen och datan hämtas.

Resten är borttaget, för det är din uppgift. Kvar finns ett enda litet exempel som går hela vägen från datan till sidan: appen hämtar evenemangen, tar med id och titel, och ritar titlarna som en lista.

Exemplet är smalt med flit. Det visar vägen, och du bygger resten.

## Så hänger det ihop

Typerna håller ihop appen. Datan går en väg, och den passerar gränsen en gång:

```
utifrån                    gränsen                    appen
fetch, localStorage   →    parse.ts              →    main.ts och dina egna moduler
unknown                    kontrollerar               litar på typerna i types.ts
                           och översätter
```

**Utifrån** vet ingen vad datan innehåller. Typen är `unknown`.

**Gränsen** kontrollerar datan och bygger om den till appens egna typer.

**Appen** innanför gränsen använder bara typerna i `types.ts`. Den kontrollerar ingenting en gång till.

### Följ exemplet

Exemplet går genom fem filer. Läs dem i den här ordningen, och följ typen `ListItem` hela vägen:

| Steg | Fil | Vad som händer |
|---|---|---|
| 1 | `src/api.ts` | Hämtar datan och lämnar tillbaka `unknown`. |
| 2 | `src/parse.ts` | Gränsen. Kontrollerar datan och bygger en `ListItem` av varje rad som går att använda. |
| 3 | `src/types.ts` | Här står `ListItem`: ett id och en titel. Här står också frågor att börja med. |
| 4 | `src/main.ts` | `load()` gör hela vägen på tre rader och sparar resultatet i `state`. |
| 5 | `src/render.ts` | Ritar listan av `ListItem`. Den kontrollerar ingenting, för gränsen har redan gjort det. |

Prova sedan att lägga till ett fält i `ListItem`, till exempel `place`, och kör `npm run check`. Kompilatorn pekar på gränsen, för där byggs raden. Rätta felet, och rita fältet i `render.ts`. Så arbetar du genom hela uppgiften.

### Övriga filer

| Fil | Vad den är till för |
|---|---|
| `src/style.css` | Layout och färger från workshopen. |
| `index.html` | Sidan. |
| `public/data/` | Datan som följer med: evenemang och SL:s hållplatser. |
| `tsconfig.json` | Inställningarna för TypeScript. `strict` är påslaget. |
| `eslint.config.js` | ESLint för TypeScript. |
| `docs/uppgift.md` | Uppgiften. |

Du får ändra, flytta och ta bort allt, även exemplet. Det som redan står i startrepot räknas inte när uppgiften bedöms, så typerna, kontrollerna och det generiska ska vara dina egna.

## Datan

### Min vecka: evenemang

`/data/events.json` innehåller `{ "events": [...] }`. Ett evenemang ser ut så här:

```json
{
  "id": 3,
  "title": "Jazzkväll med husbandet",
  "category": "Musik",
  "start": "2027-01-11T20:00",
  "end": "2027-01-11T22:30",
  "place": "Fasching",
  "price": 180,
  "soldOut": false
}
```

| Fält | Bra att veta |
|---|---|
| `category` | En av `Musik`, `Mat`, `Sport` eller `Kultur`. |
| `price` | Pris i kronor. `0` betyder gratis. |
| `end` | `null` för evenemang utan sluttid. |

### Hinner jag?: avgångar från SL

SL svarar utan nyckel på den här adressen:

```
https://transport.integration.sl.se/v1/sites/{id}/departures
```

Svaret innehåller `departures` och `stop_deviations`. En avgång har bland annat `destination`, `scheduled`, `expected`, `state`, `display` och `line`, som i sin tur har `designation` och `transport_mode`.

Titta på svaret i Network-fliken i DevTools innan du skriver dina typer, och läs om [SL Transport hos Trafiklab](https://www.trafiklab.se/api/our-apis/sl/transport/). Ta bara med de fält du använder.

`/data/sites.json` är en lista med alla hållplatser, så att användaren kan söka på namn:

```json
{ "id": 1002, "name": "Centralen" }
```

## Testa olika lägen

Lägg till i adressfältet. Lägena kan kombineras, till exempel `?source=sl&latency=0`.

| Adress | Vad händer |
|---|---|
| `/` | Laddar `events.json`, med 800 ms låtsad väntan. |
| `?source=trasig` | Laddar evenemang där flera är trasiga. Exemplet hoppar över tre av nio och säger det. Vad gör din kontroll? |
| `?source=sl` | Hämtar riktiga avgångar från SL, för hållplats 1002. Exemplets gräns säger nej, för den känner bara igen evenemang. Väljer du Hinner jag? är det ditt första steg. |
| `?source=sl&site=9192` | Samma, men för en annan hållplats. Id:n finns i `sites.json`. |
| `?source=broken` | Hämtar en fil som inte finns, så att du kan testa felläget. |
| `?latency=3000` | Väntar 3 sekunder, så att du hinner se laddningsläget. |

## Färdig CSS

`style.css` har redan utseendet för listan. Kortet passar lika bra för en avgång som för ett evenemang:

```html
<li class="event" data-category="Musik" data-sold-out="false" style="--i: 0">
  <div class="event__date">
    <span class="event__day">Mån 11 jan</span>
    <span class="event__time">20:00</span>
  </div>
  <div class="event__body">
    <h2 class="event__title">Jazzkväll med husbandet</h2>
    <p class="event__place">Fasching</p>
  </div>
  <div class="event__meta">
    <span class="event__category">Musik</span>
    <span class="event__price">180 kr</span>
  </div>
</li>
```

Det finns också `.filters` för ett filterformulär och `.events__empty` för en tom lista.
