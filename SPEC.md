# Premiäråret
Sällskapsspel på svenska: gissa när filmen hade premiär och lägg den rätt i din tidslinje. Inspirerat av tidslinjespel som Hitster och Filmking, med eget namn, egen form och egna ledtrådar.

## Skärmen (v1)
Tv:n är bordet, varje spelare har sin egen mobil som handkontroll. Inget konto. Tv:n visar QR-kod och fyra bokstäver, 1 till 10 spelare går med på samma adress.

## Regler
- Alla börjar med en film och två stjärnor. Först till 5, 7 eller 10 filmer vinner (flest filmer, sedan flest stjärnor). Oavgjort i toppen ger en film till, men högst tre.
- Tv:n spelar en scen ur filmen i YouTubes egen spelare. Klockan startar först när klippet rullar, så reklam före klippet tar ingen tid. Nio sekunder in i facit börjar nästa klipp laddas, så att reklamen hamnar medan man pratar, och när det är redo går spelet vidare efter tre sekunder om ingen tryckt Vänta, vi pratar. Titeln skrivs ut efter 8 sekunder, skådespelaren vid halva tiden och regissören vid 25 procent kvar. Vid facit rullar klippet vidare med lägre ljud.
- Går klippet inte att spela tas filmens andra klipp, och finns inget visas handlingen i stället. Efter 45 sekunder, eller när någon trycker Kör den här filmen utan klipp, startar klockan ändå.
- Man svarar med ett kort i taget, som i Filmkväll: Kom filmen före eller efter den här? Svep åt vänster för före och åt höger för efter, eller tryck på knapparna. Varje svar halverar platserna, så högst fyra svar räcker. Ångra backar ett steg. Den som vill se hela tidslinjen slår på det, och valet sparas.
- Rätt plats ger filmen. Samma år räknas som rätt på båda sidor.
- Ett fält för regissören eller exakta året, med förslag medan man skriver. Rätt regissör ger en stjärna och exakt rätt år två (högst 6 totalt). Utan klipp ger också titeln en stjärna. Efternamn räcker. Både en vald tagg och det som står kvar i fältet prövas. Regissören räknas bara innan ledtråden visar den. Små stavfel går bra, en annan films titel gör det inte.
- Stjärnor köper hjälp: årtiondet (1), dubbla (2, rätt svar ger en film till), köp filmen (3), sno en film (4, sker vid facit, aldrig någons sista film, stjärnorna tillbaka om inget finns).
- Läge Alla samtidigt: alla svarar på samma film.
- Läge En i taget: när svaret låsts har de andra 20 sekunder att utmana med en annan plats för en stjärna. Hade den första fel får den första utmanaren med rätt plats filmen.
- Räcker filmerna med klipp till ett helt parti (minst 30 i urvalet) används bara de. Annars blandas de med filmer som bara har ledtråd.
- Vid facit rullar årtalet fram på tv:n i 1,5 sekunder innan resultatet visas, även på mobilerna. Nästa film kommer av sig själv efter 20 sekunder om ingen trycker Vänta, vi pratar.
- Vill se den: varje spelare kan spara filmen vid facit. På slutskärmen visas de filmer flest vill se, till nästa filmkväll.
- Filmer: Allt blandat, Kända filmer eller Filmnörd (stumfilm, världsfilm och klassiker). Fler urval ligger under Fler val.
- Paus stoppar klockan för alla. Tappar tv:n eller en mobil kontakten eller laddas om fortsätter spelet. Den som varit borta i 20 sekunder väntar man inte på.
- Det finns också ett läge för en mobil som går runt, utan nät.

## Utseende
Svart, vitt och ett typsnitt, som Filmkväll. Varje årtionde har sin färg och gult betyder stjärnor. Före och Efter syns alltid utan att rulla på en iPhone.

## Teknik
En statisk sida utan backend och nycklar. Tv:n är spelledare och all spelstatus ligger där. Meddelanden går via öppna MQTT-förmedlare (broker.emqx.io, reserver broker.hivemq.com och mqtt.eclipseprojects.io). Därför: bara förnamn eller smeknamn, och allt från nätet tvättas och skrivs ut som text. Ska fungera i tv-webbläsare från Chrome 68.

## Filmerna
Årtalet är första premiären i världen. Kontrollerade mot öppna filmlistor 25 december 2026, utom sexton som inte fanns där eller stod med ett senare lands premiär.

## Kontroll
`npm run check` bygger och spelar hela partier i Chrome: en mobil (en_mobil.py), båda lägena med fem och tio mobiler (tv2.py), svepet, förslagen, regissören och vill se (svep.py), filmklippen med en låtsad YouTube-spelare (klipp.py) och granskarens fynd (fel.py, varv2.py). Provad en runda i Chrome 78 vid varje större version.

## Filmklippen
Bara YouTubes inbäddade spelare (iframe API), aldrig nedladdade klipp. Klippen kommer från filmbolagens kanaler och kanaler för licensierade klipp. YouTubes regler: spelaren är minst 480 gånger 270, syns hel, har inget ovanpå sig och är framme när den spelar. YouTube visar videons titel de första sekunderna, därför ger titeln ingen stjärna och därför får klippets titel aldrig innehålla ett årtal. Klippet börjar 8 sekunder in och börjar om 12 sekunder före slutet. Alla klipp är provspelade från Sverige 25 december 2026. Klipp där YouTube la reklam före är märkta med ! i `filmer.txt` och används bara när urvalet annars blir för litet.

## Inte i v1
Klipp på mobilen eller i läget med en mobil. Musik. Nedladdade klipp.

## Öppna frågor
Känns 60 sekunder rätt? Kommer det för mycket reklam? Vilka klipp är för lätta eller för svåra? Test en vecka.
