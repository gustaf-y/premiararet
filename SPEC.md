# Premiäråret
Sällskapsspel på svenska: gissa när filmen hade premiär och lägg den rätt i din tidslinje. Inspirerat av tidslinjespel som Hitster och Filmking, med eget namn, egen form och egna ledtrådar.

## Skärmen (v1)
Tv:n är bordet, varje spelare har sin egen mobil som handkontroll. Inget konto. Tv:n visar QR-kod och fyra bokstäver, 1 till 10 spelare går med på samma adress.

## Regler
- Alla börjar med en film och två stjärnor. Först till 5, 7 eller 10 filmer vinner (flest filmer, sedan flest stjärnor). Oavgjort i toppen ger en film till, men högst tre.
- Ledtråden byggs på: emoji-rebus, efter 8 sekunder handlingen, vid halva tiden en skådespelare, vid 25 procent kvar regissören.
- Man svarar med ett kort i taget, som i Filmkväll: Kom filmen före eller efter den här? Svep åt vänster för före och åt höger för efter, eller tryck på knapparna. Varje svar halverar platserna, så högst fyra svar räcker. Ångra backar ett steg. Den som vill se hela tidslinjen slår på det, och valet sparas.
- Rätt plats ger filmen. Samma år räknas som rätt på båda sidor.
- Ett fält för titel eller regissör, med förslag medan man skriver. Rätt titel ger en stjärna och rätt regissör en till (högst 6 totalt). Efternamn räcker. Både en vald tagg och det som står kvar i fältet prövas. Regissören räknas bara innan ledtråden visar den. Små stavfel går bra, en annan films titel gör det inte.
- Stjärnor köper hjälp: årtiondet (1), dubbla (2, rätt svar ger en film till), köp filmen (3), sno en film (4, sker vid facit, aldrig någons sista film, stjärnorna tillbaka om inget finns).
- Läge Alla samtidigt: alla svarar på samma film.
- Läge En i taget: när svaret låsts har de andra 20 sekunder att utmana med en annan plats för en stjärna. Hade den första fel får den första utmanaren med rätt plats filmen.
- Läge Med trailer: en spelare i taget är maskinist, ser titeln och öppnar trailern i YouTube på sin egen mobil med skärmen vänd bort. De andra hör ljudet, startar klockan och svarar. Rebusen kommer vid 60 procent kvar, handlingen vid 40, regissören vid 25, skådespelaren vid 12. Maskinisten får en stjärna och står över filmen. Trailern spelas aldrig av spelet.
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
`npm run check` bygger och spelar hela partier i Chrome: en mobil (en_mobil.py), båda lägena med fem och tio mobiler (tv2.py), svepet, förslagen, regissören och vill se (svep.py), trailerläget (mask.py) och granskarens fynd (fel.py, varv2.py). Provad en runda i Chrome 78 vid varje större version.

## Inte i v1
Trailer som spelet självt visar: YouTube kräver att titeln syns och Apples förhandsklipp får inte användas till underhållning. Därför öppnar maskinisten trailern i YouTube, och efter facit finns en vanlig länk.

## Öppna frågor
Känns 60 sekunder rätt? Vilka rebusar är för lätta eller för svåra? Test en vecka.
