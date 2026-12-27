# Premiäråret
Läs SPEC.md först. Svara Gustaf på svenska, kort, utan tankstreck. Repot är öppet: lägg aldrig in nycklar, personuppgifter eller familjens namn.

- Ändra aldrig `index.html` eller `docs/` för hand, de byggs av `npm run bygg` ur `bas.html`, `spel.js`, `stil.css`, `om.html`, `typsnitt/` och `filmer.txt`.
- Lägg nya filmer sist i `filmer.txt`, formatet står överst i filen. Sparade spel pekar på platsen i listan. Året är första premiären i världen.
- Spelet ska fungera i tv-webbläsare från Chrome 68. `utlagg.js` tolkar om syntaxen men inte funktioner: använd inte Object.hasOwn, .at eller replaceAll.
- Allt från nätet tvättas i mTvatta och hTa och skrivs ut med esc.
- Filmklipp spelas bara i YouTubes egen inbäddade spelare på tv:n (bioSynk i `spel.js`), och först när någon har svarat ja på frågan om klipp. Spelaren är hel, i vanlig storlek och utan något ovanpå. Dölj aldrig titeln, förminska aldrig spelaren för att göra den oläslig, och byt, tysta eller hoppa aldrig över reklam. Spelarna tittar i mobilen tills titeln är borta (TITEL_MS). Provspela aldrig klipp med skript och hämta aldrig YouTubes sidor automatiskt: ett nytt klipp tittar en människa igenom, och start och slut skrivs i `filmer.txt` (id@26-62). Sätt aldrig ljudet till 0, då stannar klippet i Chrome. YouTubes ruta måste finnas på sidan innan helskärm begärs, annars får inget klipp spela med ljud (`prov/ljud.py`). Kör det provet utan evaluate, för Playwright räknar evaluate som ett klick. Ladda aldrig ner klipp. Se Filmklippen i SPEC.md.
- Meddelanden mellan mobil och tv går alltid genom `kopp.skicka`, som låser dem med koden. Ändras vad som sparas eller skickas ska `om.html` och `SECURITY.md` ändras i samma PR.
- `npm run check` ska vara grön och granskaren ha sagt GODKÄNT före PR. Arbeta på en claude/-gren. Merga aldrig utan Gustafs ja: main är det familjen spelar.
