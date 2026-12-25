# Premiäråret
Sällskapsspel på svenska: gissa när filmen hade premiär och lägg den rätt i din tidslinje. Inspirerat av tidslinjespel som Hitster och Filmking, med eget namn, egen form och egna ledtrådar.

## Skärmen (v1)
Tv:n är bordet, varje spelare har sin egen mobil som handkontroll. Inget konto. Tv:n visar QR-kod och fyra bokstäver, 1 till 10 spelare går med på samma adress.

## Regler
- Alla börjar med en film och två stjärnor. Först till 5, 7 eller 10 filmer vinner (flest filmer, sedan flest stjärnor).
- Ledtråden byggs på: emoji-rebus, efter 8 sekunder handlingen, vid 60 procent kvar regissören, vid 30 procent kvar en skådespelare.
- Rätt plats ger filmen. Samma år räknas som rätt på båda sidor.
- Rätt titel ger en stjärna (högst 6). Små stavfel går bra, en annan films titel gör det inte.
- Stjärnor köper: årtiondet (1), dubbla (2, rätt svar ger en film till), köp filmen (3), sno en film (4, sker vid facit, aldrig någons sista film, stjärnorna tillbaka om inget finns).
- Läge Alla samtidigt: alla svarar på samma film.
- Läge En i taget: när svaret låsts har de andra 20 sekunder att utmana med en annan plats för en stjärna. Hade den första fel får den första utmanaren med rätt plats filmen.
- Läge Trailer: en spelare i taget är maskinist, ser titeln och öppnar trailern i YouTube på sin egen mobil med skärmen vänd bort. De andra hör ljudet, startar klockan och svarar. Rebusen kommer vid 60 procent kvar, handlingen vid 40, regissören vid 25, skådespelaren vid 12. Maskinisten får en stjärna och står över filmen. Trailern spelas aldrig av spelet.
- Vid facit rullar årtalet fram på tv:n i 1,5 sekunder innan resultatet visas, även på mobilerna.
- Paus stoppar klockan för alla. Tappar tv:n eller en mobil kontakten eller laddas om fortsätter spelet. Den som varit borta i 20 sekunder väntar man inte på.
- Det finns också ett läge för en mobil som går runt, utan nät.

## Teknik
En statisk sida utan backend och nycklar. Tv:n är spelledare och all spelstatus ligger där. Meddelanden går via öppna MQTT-förmedlare (broker.emqx.io, reserver broker.hivemq.com och mqtt.eclipseprojects.io). Därför: bara förnamn eller smeknamn, och allt från nätet tvättas och skrivs ut som text. Ska fungera i tv-webbläsare från Chrome 68.

## Filmerna
Årtalet är första premiären i världen. Kontrollerade mot öppna filmlistor 25 december 2026.

## Kontroll
`npm run check` bygger och spelar hela partier i Chrome: en mobil (en_mobil.py), båda lägena med fem och tio mobiler (tv2.py), trailerläget (mask.py) och granskarens fynd (fel.py, varv2.py). Provad en runda i Chrome 78 vid första versionen.

## Inte i v1
Trailer som spelet självt visar: YouTube kräver att titeln syns och Apples förhandsklipp får inte användas till underhållning. Därför öppnar maskinisten trailern i YouTube, och efter facit finns en vanlig länk.

## Öppna frågor
Känns 60 sekunder rätt? Vilka rebusar är för lätta eller för svåra? Test en vecka.
