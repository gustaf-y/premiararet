# Premiäråret
Sällskapsspel på svenska: gissa när filmen hade premiär och lägg den rätt i din tidslinje. Tv:n är bordet och alla har varsin mobil.

Spela: https://gustaf-y.github.io/premiararet/

Reglerna står i SPEC.md. Så bygger man: `npm ci`, ändra i `net.js`, `net.css`, `bas.html` eller filmlistorna, kör `npm run check`. Det färdiga spelet hamnar i `docs/`, som GitHub Pages visar. Spelmeddelanden går via öppna MQTT-servrar, så skriv bara smeknamn. MQTT.js och qrcode-generator är öppen källkod under MIT-licens.
