# Premiäråret
Läs SPEC.md först. Svara Gustaf på svenska, kort, utan tankstreck. Repot är öppet: lägg aldrig in nycklar, personuppgifter eller familjens namn.

- Ändra aldrig `index.html` eller `docs/` för hand, de byggs av `npm run bygg` ur `bas.html`, `spel.js`, `stil.css` och `filmer.txt`.
- Lägg nya filmer sist i `filmer.txt`, formatet står överst i filen. Sparade spel pekar på platsen i listan. Året är första premiären i världen.
- Spelet ska fungera i tv-webbläsare från Chrome 68. `utlagg.js` tolkar om syntaxen men inte funktioner: använd inte Object.hasOwn, .at eller replaceAll.
- Allt från nätet tvättas i mTvatta och hTa och skrivs ut med esc.
- Filmklipp spelas bara i YouTubes egen inbäddade spelare på tv:n (bioSynk i `spel.js`): hel, synlig och utan något ovanpå. Täck aldrig titeln: klippet visas så litet att den inte går att läsa tills den är borta (LITEN, TITEL_MS), och musen når inte rutan medan klippet spelar. Klippets titel på YouTube får helst inte innehålla ett årtal, och filmens titel får inte synas i bild (inte heller i en vattenstämpel). Klipp med reklam ska bort: spela varje nytt klipp tre gånger i Gustafs Chrome först: titta igenom nya klipp och skriv start och slut i `filmer.txt` (id@26-62). Sätt aldrig ljudet till 0, då stannar klippet i Chrome. YouTubes ruta måste finnas på sidan innan helskärm begärs, annars får inget klipp spela med ljud (`prov/ljud.py`). Kör det provet utan evaluate, för Playwright räknar evaluate som ett klick. Ladda aldrig ner klipp. Se Filmklippen i SPEC.md.
- `npm run check` ska vara grön och granskaren ha sagt GODKÄNT före PR. Arbeta på en claude/-gren. Merga aldrig utan Gustafs ja: main är det familjen spelar.
