# Puzzelmaker

Puzzels om meteen in te vullen of af te drukken, van beginnende lezer tot volwassene, in het Nederlands en Engels.
Puur HTML/CSS/JavaScript: geen installatie, geen build-stap, werkt offline.

**Puzzelsoorten:** kruiswoord · woordzoeker · sudoku · rekenpuzzel · speurpuzzel · geheimschrift · woordladder · nonogram
**Extra:** timer, score met sterren, persoonlijk record per soort en niveau, NL/EN-wissel, printen (A4) met optionele oplossingspagina,
klein schermtoetsenbord op tablet en telefoon (knop ⌨ schakelt naar het gewone toetsenbord).

## Starten

Dubbelklik op `index.html`, of start een lokale server:

```bash
python3 -m http.server 8737 --directory puzzelmaker
```

en open http://localhost:8737.

## Niveaus

| Niveau    | Leeftijd | Kruiswoord               | Woordzoeker              | Sudoku          | Rekenpuzzel                       |
|-----------|----------|--------------------------|--------------------------|-----------------|-----------------------------------|
| Starter   | 5–7      | 6 woorden, emoji-hints   | 6×6, → ↓                 | 4×4 met fruit   | 2×2, alleen plus, tot 10          |
| Beginner  | 7–9      | 8 woorden, voorlezen 🔊  | 8×8, + diagonaal         | 6×6             | 3×3, plus en min                  |
| Gevorderd | 9–12     | 11 woorden               | 10×10, + achterstevoren  | 9×9 makkelijk   | 3×3, + − ×                        |
| Tiener    | 12–16    | 14 woorden               | 12×12, alle richtingen   | 9×9 gemiddeld   | 3×3, + − ×, meer lege vakjes      |
| Volwassen | 16+      | 18 woorden, puzzelstijl  | 14×14, alle richtingen   | 9×9 moeilijk    | 3×3, cijfers 1–9 elk één keer     |

Sudoku's en rekenpuzzels hebben altijd precies één oplossing (gecontroleerd met een oplosser).

## Score

Basis = 100 × niveau. Sneller dan de richttijd geeft tot 1,5× punten; elke hint kost 10%.
"Oplossing tonen" = geen punten. Sterren: ★★★ zonder hints en binnen de richttijd.
Records worden per browser bewaard (localStorage). Richttijden staan per type in `targets`.

## Overzicht, reeks en prestaties

Elke opgeloste puzzel wordt bewaard in de browser (`js/stats.js`, sleutel `puzzelmaker.log`; alleen op dit apparaat). De knop met het vlammetje bovenin opent **Mijn overzicht**: de reeks (dagen op rij, met record), een weekgrafiek (vorige weken terugbladeren), wat je per puzzelsoort speelde en 36 prestaties, per niveau (Starter … Volwassen apart; alleen puzzels van dat niveau tellen mee). Behaalde prestaties worden apart bewaard (`puzzelmaker.badges`), dus eens verdiend blijft verdiend, ook als je voorwaarden later aanpast. Puzzels waarbij de oplossing getoond is, tellen niet mee. Controleren kost punten: elke fout die het aanwijst telt als een hint.

**Spelers.** In het overzicht kun je spelers toevoegen (naam, plaatje, categorie = niveau). Elke speler heeft een eigen reeks, weekoverzicht, prestaties en records. Wie een andere speler kiest, krijgt meteen diens niveau; kiest een speler zelf een ander niveau, dan wordt dat zijn/haar nieuwe categorie. De eerste speler ("Ik") houdt de resultaten van vóór de spelers.

## Structuur

```
index.html
css/style.css                     design + printopmaak (A4)
js/core.js                        namespace, niveaus, teksten NL/EN, random, woordenbank, helpers
js/data/woorden-nl.js             basislijst Nederlands: woord|omschrijving per regel
js/data/woorden-nl-extra*.js      aanvullingen, samen ~5000 Nederlandse woorden
js/data/words-en.js               ~1050 Engelse woorden voor Nederlandstaligen: word|clue|vertaling
js/puzzles/kruiswoord/            generator.js, view.js, kruiswoord.js
js/puzzles/woordzoeker/           woordzoeker.js
js/puzzles/sudoku/                sudoku.js
js/puzzles/rekenen/               rekenen.js
js/puzzles/speurpuzzel/           speurpuzzel.js (detective op een plattegrond, eigen variant op het murdoku-genre)
js/puzzles/geheimschrift/         geheimschrift.js (getallen = letters; woorden, zinnen en spreekwoorden)
js/puzzles/woordladder/           woordladder.js (één letter per stap; woorden uit de woordenbank)
js/puzzles/nonogram/              nonogram.js (plaatjes 5×5 en 8×8, patronen 10×10 t/m 15×15)
js/data/words-en-extra.js         extra korte Engelse woorden (vooral voor de woordladder)
js/app.js                         app-schil: tabs, taal, niveau, timer, score, printen, URL
```

- **Zelfde puzzel terug:** de URL bevat taal/soort/niveau/nummer (bv. `#nl/sudoku/3/4821`). Dezelfde link geeft altijd exact dezelfde puzzel.
- **Woorden toevoegen:** zet een regel `woord|omschrijving` bij in het juiste niveau. Accenten worden automatisch verwijderd; IJ telt als twee vakjes.
- **Nieuwe taal:** voeg teksten toe aan `P.STRINGS` in `core.js`, een woordenbestand in `js/data/`, en een knop in `index.html`.
- **Nieuw puzzeltype:** maak een map in `js/puzzles/` die `Puzzel.register({ id, label, targets, create, mount, renderPrint })` aanroept en laad hem in `index.html`. `mount` geeft `{ tools, actions }` terug en roept `onStart`, `onHint`, `onRevealAll` en `onSolved` aan; timer, score en werkbalk komen dan vanzelf mee.

## Kruiswoord: kruisingen

De generator bouwt eerst een paar roosters en verbetert het beste daarna in 300 rondes: zwak gekruiste woorden eruit, betere erin. Zo zit ongeveer de helft van de letters van elk woord ook in een ander woord en heeft bijna geen enkel woord maar één kruising. Per puzzel doet maar een deel van de woordenlijst mee, zodat niet steeds dezelfde woorden terugkomen.

## Speurpuzzel

Plattegrond met kamers en voorwerpen. In elke rij en kolom staat precies één persoon (of het "slachtoffer").
Op sommige voorwerpen kan niemand staan (plant, kast), op andere wel (stoel, bed, paard). "Naast" telt alleen binnen
dezelfde kamer, niet door een muur heen. De dader is de enige die samen met het slachtoffer in een kamer was.

- **Gebouw** (`makeOutline`): vierkant, L, Z, T, H, plus, U, trap, afgerond of met een binnenplaats; sommige verhalen hebben een eigen vorm (`THEME`: schip, kasteel met kantelen).
- **Kamers** (`makeRooms`): recht, met een lange gang, een middenkamer, L/T-vormen of grillig.
- **Voorwerpen** (`OBJ`, per verhaal in `THINGS`): elke puzzel gebruikt een paar voorwerpen die bij de locatie passen.
- **Aanwijzingen** (`types` in `CFG`): kamer, niet in kamer, A of B, op/in iets, op een leeg vakje, (niet) naast, kamer met/zonder iets,
  grootste/kleinste kamer, rand, zelfde kamer als iemand, links/rechts/hoger/lager dan iemand (of precies één rij/kolom), bij een raam, iemand met een hoed/bril/sjaal, alleen, lege kamer, aantal verdachten.
- **Ongedaan maken** (`step`/`undo` in `mount`): elke zet, notitie, hintstap en Wissen kan terug, ook met Cmd+Z.
- **Tekening** (`drawFloorplan`, `portrait`): de vloer volgt uit de naam van de kamer (`FLOOR_RULES`), verdachten krijgen een getekend portret.
- **Namen** (`NAMES`): per puzzel andere namen, altijd met verschillende beginletters.

28 verhalen, per puzzel wordt er één gekozen:
- 5–9 jaar: taart, klassenknuffel, wedstrijdbal, papegaai, cadeautje, zwembril, gouden ei, zak snoep
- 9–12 jaar: diamant, schilderij, schatkaart, maansteen, hoge hoed, filmscript
- 12+: landhuis, cruise, kasteel, hotel, nachttrein, skichalet, theater, eiland
De generator kiest net zoveel aanwijzingen dat er precies één oplossing is (gecontroleerd met een oplosser).

## Uitleg-hints

Bij sudoku, speurpuzzel, geheimschrift, woordladder en nonogram legt **Hint** eerst uit *waarom* een stap klopt
(bijvoorbeeld "In deze rij kan de 7 maar op één plek") en markeert de plek. Druk nog eens op Hint om de stap uit te voeren.
Een fout wordt eerst aangewezen. Elke druk op Hint kost 10% van de punten.

## Notities

Sudoku: ✏️ Notities (of Shift + cijfer). Speurpuzzel: ✏️ Notities aan, kies een naam en tik op vakjes waar die persoon
misschien stond; er verschijnen kleine gekleurde rondjes. Wie je neerzet, verdwijnt uit de notities in dezelfde rij en kolom.

## Nonogram

Elke puzzel is op te lossen met alleen logica per rij en kolom (gecontroleerd met een lijnoplosser), en heeft dus één oplossing.
Plaatjes toevoegen: in `PICS` een regel `["naam", "name", "#..#.|....."]` (`#` = ingekleurd); de app slaat plaatjes over die niet logisch op te lossen zijn.
