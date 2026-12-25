# Premiäråret
Läs SPEC.md först. Svara Gustaf på svenska, kort, utan tankstreck. Repot är öppet: lägg aldrig in nycklar, personuppgifter eller familjens namn.

- Ändra aldrig `index.html` eller `docs/` för hand, de byggs av `npm run bygg` ur `bas.html`, `net.js`, `net.css` och filmlistorna.
- Lägg nya filmer sist i `nya2.txt` (titel|år|regissör|ledtråd|S för svensk) och en rebus i `emoji.txt`. Sparade spel pekar på platsen i listan. Året är första premiären i världen.
- Spelet ska fungera i tv-webbläsare från Chrome 68. `utlagg.js` tolkar om syntaxen men inte funktioner: använd inte Object.hasOwn, .at eller replaceAll.
- Allt från nätet tvättas i mTvatta och hTa och skrivs ut med esc.
- Spela aldrig upp trailers eller musikklipp i spelet, se Inte i v1 i SPEC.md.
- `npm run check` ska vara grön och granskaren ha sagt GODKÄNT före PR. Arbeta på en claude/-gren. Merga aldrig utan Gustafs ja: main är det familjen spelar.
