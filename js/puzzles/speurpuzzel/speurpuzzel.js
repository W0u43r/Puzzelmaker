/*
 * Puzzeltype "Speurpuzzel": een detectivepuzzel op een plattegrond.
 * - Het rooster is verdeeld in kamers met meubels.
 * - In elke rij en elke kolom staat precies één persoon (of het "slachtoffer": taart, diamant…).
 * - Op een plant, kast of tafel kan niemand staan; op een stoel of bed wel.
 * - Met de aanwijzingen zet je iedereen op de juiste plek.
 * - De dader is de enige die samen met het slachtoffer in een kamer was.
 * Elke puzzel heeft precies één oplossing (gecontroleerd met een oplosser).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  /* ---------------- Inhoud ---------------- */

  const OBJ = {
    stoel: { emoji: "🪑", free: true },
    bed:   { emoji: "🛏️", free: true },
    plant: { emoji: "🪴" },
    // Voor kast en tafel bestaan geen duidelijke emoji's: eigen tekeningetjes in houtkleur.
    kast: { svg: `<svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="2" width="16" height="18.5" rx="1.6" fill="#c08a55" stroke="#6e4524" stroke-width="1.2"/>
      <line x1="12" y1="2.6" x2="12" y2="19.9" stroke="#6e4524" stroke-width="1.1"/>
      <circle cx="10.3" cy="11.2" r="0.95" fill="#3d2410"/><circle cx="13.7" cy="11.2" r="0.95" fill="#3d2410"/>
      <rect x="5" y="20.5" width="2.2" height="1.8" fill="#6e4524"/><rect x="16.8" y="20.5" width="2.2" height="1.8" fill="#6e4524"/>
    </svg>` },
    tafel: { svg: `<svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.8" y="7" width="20.4" height="3.2" rx="1" fill="#c08a55" stroke="#6e4524" stroke-width="1.2"/>
      <rect x="4" y="10.2" width="2.3" height="10.6" fill="#a87446" stroke="#6e4524" stroke-width="1"/>
      <rect x="17.7" y="10.2" width="2.3" height="10.6" fill="#a87446" stroke="#6e4524" stroke-width="1"/>
      <rect x="6.3" y="13.2" width="11.4" height="1.6" fill="#a87446"/>
    </svg>` },
  };
  const BLOCKED = ["plant", "kast", "tafel"], FREE = ["stoel", "bed"];
  const NO_BED = ["stoel", "plant", "kast", "tafel"];
  const HUES = [28, 210, 120, 330, 268, 48, 180, 0];

  const TXT = {
    nl: { obj: { stoel: "stoel", bed: "bed", plant: "plant", kast: "kast", tafel: "tafel" },
          names: ["Anna", "Bram", "Chris", "Daan", "Eva", "Fleur", "Gijs"] },
    en: { obj: { stoel: "chair", bed: "bed", plant: "plant", kast: "cupboard", tafel: "table" },
          names: ["Alice", "Ben", "Chloe", "Dan", "Emma", "Finn", "Grace"] },
  };

  // Teksten voor notities en uitleg-hints.
  const HINTS = {
    nl: {
      notesHelp: "Kies een naam en tik op vakjes waar die persoon misschien stond.",
      wrong: (nm) => `${cap(nm)} staat nog niet op de goede plek. Haal die weg en kijk opnieuw naar de aanwijzingen.`,
      taken: " De bezette rijen en kolommen vallen af.",
      single: (nm, why, taken) => `Kijk naar ${nm}: ${why || "geen aanwijzing, maar"}${taken} Er is nog maar één vakje waar dat kan: het gemarkeerde vakje. Druk nog eens op Hint om ${nm} daar neer te zetten.`,
      line: (kind, k, nm) => `In ${kind === "row" ? "rij" : "kolom"} ${k} moet iemand staan, en alleen ${nm} kan daar nog. Druk nog eens op Hint om ${nm} neer te zetten.`,
      few: (nm, k) => `Dit is een lastige stap. ${cap(nm)} kan nog op ${k} plekken (gemarkeerd). Probeer ze een voor een: welke past bij de andere aanwijzingen? Druk nog eens op Hint voor het antwoord.`,
    },
    en: {
      notesHelp: "Pick a name and tap squares where that person might have been.",
      wrong: (nm) => `${cap(nm)} is not in the right place yet. Take it off and look at the clues again.`,
      taken: " Rows and columns that are already taken are out.",
      single: (nm, why, taken) => `Look at ${nm}: ${why || "no clue, but"}${taken} Only one square is left where that works: the highlighted one. Press Hint again to place ${nm} there.`,
      line: (kind, k, nm) => `Someone has to be in ${kind} ${k}, and only ${nm} still fits there. Press Hint again to place ${nm}.`,
      few: (nm, k) => `This one is tricky. ${cap(nm)} can still go in ${k} places (highlighted). Try each one: which fits the other clues? Press Hint again for the answer.`,
    },
  };
  const HX = () => HINTS[P.lang] || HINTS.nl;

  /*
   * Verhalen per leeftijdsgroep. Elk verhaal heeft een eigen locatie met eigen kamers:
   * [NL "in/op …", NL label, EN "in/on …", EN label]. Per puzzel kiest de generator er één.
   */
  const R = (nl, nlL, en, enL) => ({ nl, nlL, en, enL });
  const HOUSE = [
    R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
    R("in de woonkamer", "Woonkamer", "in the living room", "Living room"),
    R("in de slaapkamer", "Slaapkamer", "in the bedroom", "Bedroom"),
    R("in de badkamer", "Badkamer", "in the bathroom", "Bathroom"),
    R("in de tuin", "Tuin", "in the garden", "Garden"),
    R("in de hal", "Hal", "in the hall", "Hall"),
    R("op zolder", "Zolder", "in the attic", "Attic"),
    R("in de speelkamer", "Speelkamer", "in the playroom", "Playroom"),
  ];
  const MANOR = [
    R("in de bibliotheek", "Bibliotheek", "in the library", "Library"),
    R("in de salon", "Salon", "in the drawing room", "Drawing room"),
    R("in de eetkamer", "Eetkamer", "in the dining room", "Dining room"),
    R("in de serre", "Serre", "in the conservatory", "Conservatory"),
    R("in de wijnkelder", "Wijnkelder", "in the wine cellar", "Wine cellar"),
    R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
    R("in de biljartkamer", "Biljartkamer", "in the billiard room", "Billiard room"),
    R("in de studeerkamer", "Studeerkamer", "in the study", "Study"),
  ];

  const STORIES = {
    kids: [
      { id: "taart", icon: "🎂", rooms: HOUSE,
        nl: { title: "Wie heeft de taart opgegeten?", victim: "De taart", verb: "stond", culprit: "snoepdief",
              intro: "Op het feest is de taart verdwenen! Zet iedereen op de goede plek. Wie was er alleen met de taart?" },
        en: { title: "Who ate the cake?", victim: "The cake", culprit: "cake thief",
              intro: "The cake has vanished from the party! Put everyone in the right place. Who was alone with the cake?" } },
      { id: "knuffel", icon: "🧸", objects: NO_BED, rooms: [
          R("in het klaslokaal", "Klas", "in the classroom", "Classroom"),
          R("in de gymzaal", "Gymzaal", "in the gym", "Gym"),
          R("in de aula", "Aula", "in the hall", "Hall"),
          R("op de speelplaats", "Speelplaats", "in the playground", "Playground"),
          R("in de kantine", "Kantine", "in the canteen", "Canteen"),
          R("in de bibliotheek", "Bieb", "in the library", "Library"),
          R("in de gang", "Gang", "in the corridor", "Corridor"),
          R("in de lerarenkamer", "Lerarenkamer", "in the staff room", "Staff room")],
        nl: { title: "Wie heeft de klassenknuffel verstopt?", victim: "De knuffel", verb: "lag", culprit: "grapjas",
              intro: "De knuffel van de klas is zoek! Waar was iedereen in de pauze? Wie was er alleen met de knuffel?" },
        en: { title: "Who hid the class teddy?", victim: "The teddy", culprit: "prankster",
              intro: "The class teddy is missing! Where was everyone at break time? Who was alone with the teddy?" } },
      { id: "bal", icon: "⚽", objects: NO_BED, rooms: [
          R("in de kleedkamer", "Kleedkamer", "in the changing room", "Changing room"),
          R("in de kantine", "Kantine", "in the clubhouse", "Clubhouse"),
          R("op het veld", "Veld", "on the pitch", "Pitch"),
          R("op de tribune", "Tribune", "in the stands", "Stands"),
          R("in de douches", "Douches", "in the showers", "Showers"),
          R("in het materiaalhok", "Materiaalhok", "in the kit room", "Kit room"),
          R("bij de ingang", "Ingang", "at the entrance", "Entrance"),
          R("op de parkeerplaats", "Parkeerplaats", "in the car park", "Car park")],
        nl: { title: "Wie heeft de wedstrijdbal gepakt?", victim: "De bal", verb: "lag", culprit: "baldief",
              intro: "Vlak voor de wedstrijd is de bal weg! Zoek uit waar iedereen was. Wie was er alleen met de bal?" },
        en: { title: "Who took the match ball?", victim: "The ball", culprit: "ball thief",
              intro: "Just before kick-off the ball is gone! Work out where everyone was. Who was alone with the ball?" } },
      { id: "papegaai", icon: "🦜", objects: NO_BED, rooms: [
          R("in het apenhuis", "Apenhuis", "in the monkey house", "Monkeys"),
          R("in het aquarium", "Aquarium", "in the aquarium", "Aquarium"),
          R("in het vogelhuis", "Vogelhuis", "in the bird house", "Birds"),
          R("in het reptielenhuis", "Reptielen", "in the reptile house", "Reptiles"),
          R("op de kinderboerderij", "Kinderboerderij", "at the petting zoo", "Petting zoo"),
          R("in het restaurant", "Restaurant", "in the restaurant", "Restaurant"),
          R("in de speeltuin", "Speeltuin", "in the playground", "Playground"),
          R("bij de ingang", "Ingang", "at the entrance", "Entrance")],
        nl: { title: "Wie liet de papegaai ontsnappen?", victim: "De papegaai", verb: "zat", culprit: "boosdoener",
              intro: "In de dierentuin vliegt de papegaai rond! Wie heeft zijn kooitje opengedaan? Wie was er alleen met de papegaai?" },
        en: { title: "Who let the parrot out?", victim: "The parrot", culprit: "culprit",
              intro: "The parrot is flying around the zoo! Who opened its cage? Who was alone with the parrot?" } },
      { id: "cadeau", icon: "🎁", rooms: HOUSE,
        nl: { title: "Wie heeft het cadeautje opengemaakt?", victim: "Het cadeautje", verb: "lag", culprit: "stiekemerd",
              intro: "Het cadeautje voor oma is al open! Dat mocht nog niet. Wie was er alleen met het cadeautje?" },
        en: { title: "Who opened the present?", victim: "The present", culprit: "sneak",
              intro: "Grandma's present has already been opened! That wasn't allowed yet. Who was alone with the present?" } },
      { id: "zwembril", icon: "🥽", objects: NO_BED, rooms: [
          R("bij het diepe bad", "Diepe bad", "by the deep pool", "Deep pool"),
          R("bij het pierenbad", "Pierenbad", "by the paddling pool", "Paddling pool"),
          R("op de glijbaan", "Glijbaan", "on the slide", "Slide"),
          R("in de kleedkamer", "Kleedkamer", "in the changing room", "Changing room"),
          R("bij de kassa", "Kassa", "at the ticket desk", "Tickets"),
          R("in de kantine", "Kantine", "in the café", "Café"),
          R("op de ligweide", "Ligweide", "on the lawn", "Lawn"),
          R("in de douches", "Douches", "in the showers", "Showers")],
        nl: { title: "Wie heeft de zwembril verstopt?", victim: "De zwembril", verb: "lag", culprit: "grappenmaker",
              intro: "In het zwembad is de zwembril van de badmeester zoek! Waar was iedereen? Wie was er alleen met de zwembril?" },
        en: { title: "Who hid the goggles?", victim: "The goggles", culprit: "joker",
              intro: "The lifeguard's goggles are missing at the pool! Where was everyone? Who was alone with the goggles?" } },
      { id: "ei", icon: "🥚", objects: NO_BED, rooms: [
          R("in de stal", "Stal", "in the barn", "Barn"),
          R("in het kippenhok", "Kippenhok", "in the hen house", "Hen house"),
          R("in de schuur", "Schuur", "in the shed", "Shed"),
          R("in de moestuin", "Moestuin", "in the vegetable patch", "Vegetables"),
          R("op het erf", "Erf", "in the farmyard", "Farmyard"),
          R("in de boomgaard", "Boomgaard", "in the orchard", "Orchard"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("op de hooizolder", "Hooizolder", "in the hayloft", "Hayloft")],
        nl: { title: "Wie heeft het gouden ei gepakt?", victim: "Het gouden ei", verb: "lag", culprit: "eierdief",
              intro: "Op de boerderij heeft de kip een gouden ei gelegd. En nu is het weg! Wie was er alleen met het gouden ei?" },
        en: { title: "Who took the golden egg?", victim: "The golden egg", culprit: "egg thief",
              intro: "On the farm the hen laid a golden egg. And now it's gone! Who was alone with the golden egg?" } },
      { id: "snoep", icon: "🍬", rooms: [
          R("in de tent", "Tent", "in the tent", "Tent"),
          R("in de caravan", "Caravan", "in the caravan", "Caravan"),
          R("bij het kampvuur", "Kampvuur", "by the campfire", "Campfire"),
          R("bij het meertje", "Meertje", "by the lake", "Lake"),
          R("in de speeltuin", "Speeltuin", "in the playground", "Playground"),
          R("in de kantine", "Kantine", "in the camp shop", "Shop"),
          R("in de douches", "Douches", "in the shower block", "Showers"),
          R("in het bos", "Bos", "in the woods", "Woods")],
        nl: { title: "Wie heeft de zak snoep leeggegeten?", victim: "De zak snoep", verb: "lag", culprit: "smulpaap",
              intro: "Op de camping is de zak snoep ineens leeg! Zoek uit waar iedereen was. Wie was er alleen met het snoep?" },
        en: { title: "Who ate all the sweets?", victim: "The bag of sweets", culprit: "sweet tooth",
              intro: "At the campsite the bag of sweets is suddenly empty! Work out where everyone was. Who was alone with the sweets?" } },
    ],
    mid: [
      { id: "diamant", icon: "💎", rooms: MANOR,
        nl: { title: "Wie heeft de diamant gestolen?", victim: "De diamant", verb: "lag", culprit: "dief",
              intro: "De kostbare diamant is weg uit het landhuis! Ontdek waar iedereen was en wie er alleen bij de diamant was." },
        en: { title: "Who stole the diamond?", victim: "The diamond", culprit: "thief",
              intro: "The precious diamond has vanished from the manor! Work out where everyone was and who was alone with it." } },
      { id: "schilderij", icon: "🖼️", objects: NO_BED, rooms: [
          R("in de grote zaal", "Grote zaal", "in the great hall", "Great hall"),
          R("in de beeldenzaal", "Beelden", "in the sculpture hall", "Sculptures"),
          R("in de museumwinkel", "Winkel", "in the gift shop", "Gift shop"),
          R("in het museumcafé", "Café", "in the café", "Café"),
          R("in het depot", "Depot", "in the storeroom", "Storeroom"),
          R("in het kantoor", "Kantoor", "in the office", "Office"),
          R("in de garderobe", "Garderobe", "in the cloakroom", "Cloakroom"),
          R("in het trappenhuis", "Trappenhuis", "in the stairwell", "Stairwell")],
        nl: { title: "Wie heeft het schilderij gestolen?", victim: "Het schilderij", verb: "stond", culprit: "kunstrover",
              intro: "In het museum is een beroemd schilderij verdwenen. Reconstrueer waar iedereen was en vind de kunstrover." },
        en: { title: "Who stole the painting?", victim: "The painting", culprit: "art thief",
              intro: "A famous painting has disappeared from the museum. Work out where everyone was and find the art thief." } },
      { id: "schatkaart", icon: "🗺️", rooms: [
          R("in de kapiteinshut", "Kapiteinshut", "in the captain's cabin", "Captain's cabin"),
          R("in de kombuis", "Kombuis", "in the galley", "Galley"),
          R("op het dek", "Dek", "on deck", "Deck"),
          R("in het ruim", "Ruim", "in the hold", "Hold"),
          R("in het kraaiennest", "Kraaiennest", "in the crow's nest", "Crow's nest"),
          R("in de kruitkamer", "Kruitkamer", "in the powder room", "Powder room"),
          R("in het slaapruim", "Slaapruim", "in the crew quarters", "Quarters"),
          R("bij het roer", "Roer", "at the helm", "Helm")],
        nl: { title: "Wie heeft de schatkaart gestolen?", victim: "De schatkaart", verb: "lag", culprit: "verrader",
              intro: "Aan boord van het piratenschip is de schatkaart verdwenen! Wie van de bemanning is de verrader?" },
        en: { title: "Who stole the treasure map?", victim: "The treasure map", culprit: "traitor",
              intro: "The treasure map has vanished aboard the pirate ship! Which crew member is the traitor?" } },
      { id: "maansteen", icon: "🚀", rooms: [
          R("in de commandokamer", "Commando", "in the control room", "Control room"),
          R("in het lab", "Lab", "in the lab", "Lab"),
          R("in de eetzaal", "Eetzaal", "in the mess hall", "Mess hall"),
          R("in de slaapcabine", "Slaapcabine", "in the sleeping pod", "Sleeping pod"),
          R("in de kas", "Kas", "in the greenhouse", "Greenhouse"),
          R("in de luchtsluis", "Luchtsluis", "in the airlock", "Airlock"),
          R("in de werkplaats", "Werkplaats", "in the workshop", "Workshop"),
          R("in de sportruimte", "Sportruimte", "in the gym", "Gym")],
        nl: { title: "Wie heeft de maansteen gepakt?", victim: "De maansteen", verb: "lag", culprit: "saboteur",
              intro: "Op het ruimtestation is de zeldzame maansteen verdwenen. Niemand kan weg. Wie van de bemanning is de saboteur?" },
        en: { title: "Who took the moon rock?", victim: "The moon rock", culprit: "saboteur",
              intro: "The rare moon rock has vanished from the space station. Nobody can leave. Which crew member is the saboteur?" } },
      { id: "hoed", icon: "🎩", rooms: [
          R("in de piste", "Piste", "in the ring", "Ring"),
          R("achter de coulissen", "Coulissen", "backstage", "Backstage"),
          R("in de kleedwagen", "Kleedwagen", "in the dressing trailer", "Dressing trailer"),
          R("in de woonwagen", "Woonwagen", "in the caravan", "Caravan"),
          R("in de dierenstal", "Dierenstal", "in the animal tent", "Animals"),
          R("op de tribune", "Tribune", "in the stands", "Stands"),
          R("bij de kassa", "Kassa", "at the ticket booth", "Tickets"),
          R("in de kantine", "Kantine", "in the canteen", "Canteen")],
        nl: { title: "Wie heeft de hoge hoed gestolen?", victim: "De hoge hoed", verb: "lag", culprit: "boef",
              intro: "Vlak voor de show is de hoge hoed van de goochelaar weg. Zonder hoed geen konijn! Wie is de boef?" },
        en: { title: "Who stole the top hat?", victim: "The top hat", culprit: "crook",
              intro: "Just before the show the magician's top hat is gone. No hat, no rabbit! Who is the crook?" } },
      { id: "script", icon: "🎬", objects: NO_BED, rooms: [
          R("in de studio", "Studio", "in the studio", "Studio"),
          R("in de kleedkamer", "Kleedkamer", "in the dressing room", "Dressing room"),
          R("in de make-upruimte", "Make-up", "in the make-up room", "Make-up"),
          R("in de regiekamer", "Regie", "in the control booth", "Control booth"),
          R("in de montagekamer", "Montage", "in the editing room", "Editing"),
          R("in de requisietenkamer", "Requisieten", "in the props room", "Props"),
          R("in de kantine", "Kantine", "in the canteen", "Canteen"),
          R("bij de ingang", "Ingang", "at the entrance", "Entrance")],
        nl: { title: "Wie heeft het filmscript gestolen?", victim: "Het script", verb: "lag", culprit: "spion",
              intro: "Het geheime script van de nieuwe film is weg uit de studio. Iemand wil het einde verklappen. Wie is de spion?" },
        en: { title: "Who stole the film script?", victim: "The script", culprit: "spy",
              intro: "The secret script of the new film is missing from the studio. Someone wants to spoil the ending. Who is the spy?" } },
    ],
    adult: [
      { id: "landhuis", icon: "💀", rooms: MANOR,
        nl: { title: "Moord in het landhuis", victim: "Het slachtoffer", verb: "lag", culprit: "dader",
              intro: "In het landhuis is een lichaam gevonden. Reconstrueer waar iedereen was en ontmasker de dader." },
        en: { title: "Murder at the manor", victim: "The victim", culprit: "murderer",
              intro: "A body has been found in the manor. Reconstruct where everyone was and unmask the murderer." } },
      { id: "cruise", icon: "🚢", rooms: [
          R("op het promenadedek", "Dek", "on the promenade deck", "Deck"),
          R("in het restaurant", "Restaurant", "in the restaurant", "Restaurant"),
          R("in het casino", "Casino", "in the casino", "Casino"),
          R("in de hut", "Hut", "in the cabin", "Cabin"),
          R("bij het zwembad", "Zwembad", "by the pool", "Pool"),
          R("in het theater", "Theater", "in the theatre", "Theatre"),
          R("op de brug", "Brug", "on the bridge", "Bridge"),
          R("in de bar", "Bar", "in the bar", "Bar")],
        nl: { title: "Moord op de oceaan", victim: "Het slachtoffer", verb: "lag", culprit: "dader",
              intro: "Midden op zee wordt een passagier dood gevonden. Niemand kon van boord. Wie van de gasten is de dader?" },
        en: { title: "Murder on the ocean", victim: "The victim", culprit: "murderer",
              intro: "In the middle of the sea a passenger is found dead. Nobody could leave the ship. Which guest did it?" } },
      { id: "kasteel", icon: "🏰", rooms: [
          R("in de troonzaal", "Troonzaal", "in the throne room", "Throne room"),
          R("in de kerker", "Kerker", "in the dungeon", "Dungeon"),
          R("in de wapenzaal", "Wapenzaal", "in the armoury", "Armoury"),
          R("in de kapel", "Kapel", "in the chapel", "Chapel"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("in de torenkamer", "Toren", "in the tower", "Tower"),
          R("op de binnenplaats", "Binnenplaats", "in the courtyard", "Courtyard"),
          R("in de ridderzaal", "Ridderzaal", "in the knights' hall", "Knights' hall")],
        nl: { title: "Moord in het kasteel", victim: "De graaf", verb: "lag", culprit: "dader",
              intro: "Tijdens het banket wordt de graaf dood aangetroffen. De poort was dicht. Wie van de gasten is de dader?" },
        en: { title: "Murder at the castle", victim: "The count", culprit: "murderer",
              intro: "During the banquet the count is found dead. The gate was shut. Which of the guests is the murderer?" } },
      { id: "hotel", icon: "🏨", rooms: [
          R("in de lobby", "Lobby", "in the lobby", "Lobby"),
          R("in de bar", "Bar", "in the bar", "Bar"),
          R("in het restaurant", "Restaurant", "in the restaurant", "Restaurant"),
          R("in de suite", "Suite", "in the suite", "Suite"),
          R("in de sauna", "Sauna", "in the sauna", "Sauna"),
          R("in de fitnessruimte", "Fitness", "in the gym", "Gym"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("in de wasserij", "Wasserij", "in the laundry", "Laundry")],
        nl: { title: "De laatste gast", victim: "De hoteleigenaar", verb: "lag", culprit: "dader",
              intro: "In het grand hotel wordt de eigenaar 's nachts dood gevonden. Alle gasten hebben een verhaal. Wie liegt er?" },
        en: { title: "The last guest", victim: "The hotel owner", culprit: "murderer",
              intro: "In the grand hotel the owner is found dead at night. Every guest has a story. Who is lying?" } },
      { id: "trein", icon: "🚂", rooms: [
          R("in de restauratiewagen", "Restauratie", "in the dining car", "Dining car"),
          R("in de slaapwagen", "Slaapwagen", "in the sleeping car", "Sleeper"),
          R("in de bagagewagen", "Bagage", "in the luggage van", "Luggage"),
          R("in de locomotief", "Locomotief", "in the engine", "Engine"),
          R("in de salonwagen", "Salon", "in the lounge car", "Lounge"),
          R("in de eerste klas", "Eerste klas", "in first class", "First class"),
          R("op het balkon", "Balkon", "on the rear platform", "Platform"),
          R("in de postwagen", "Postwagen", "in the mail car", "Mail car")],
        nl: { title: "Moord in de nachttrein", victim: "Het slachtoffer", verb: "lag", culprit: "dader",
              intro: "De nachttrein staat vast in de sneeuw. In een van de wagons ligt een lichaam. Wie van de reizigers is de dader?" },
        en: { title: "Murder on the night train", victim: "The victim", culprit: "murderer",
              intro: "The night train is stuck in the snow. A body lies in one of the carriages. Which traveller did it?" } },
      { id: "chalet", icon: "🏔️", rooms: [
          R("in de huiskamer", "Huiskamer", "in the living room", "Living room"),
          R("bij de open haard", "Open haard", "by the fireplace", "Fireplace"),
          R("in de skikelder", "Skikelder", "in the ski room", "Ski room"),
          R("in de sauna", "Sauna", "in the sauna", "Sauna"),
          R("op de slaapzolder", "Slaapzolder", "in the loft", "Loft"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("op het terras", "Terras", "on the terrace", "Terrace"),
          R("in de garage", "Garage", "in the garage", "Garage")],
        nl: { title: "Moord in de sneeuw", victim: "De berggids", verb: "lag", culprit: "dader",
              intro: "Een sneeuwstorm sluit het chalet van de buitenwereld af. 's Ochtends wordt de berggids dood gevonden. Wie is de dader?" },
        en: { title: "Murder in the snow", victim: "The mountain guide", culprit: "murderer",
              intro: "A snowstorm cuts the chalet off from the world. In the morning the mountain guide is found dead. Who did it?" } },
      { id: "theater", icon: "🎭", objects: NO_BED, rooms: [
          R("op het toneel", "Toneel", "on the stage", "Stage"),
          R("in de coulissen", "Coulissen", "in the wings", "Wings"),
          R("in de kleedkamer", "Kleedkamer", "in the dressing room", "Dressing room"),
          R("in de foyer", "Foyer", "in the foyer", "Foyer"),
          R("in de orkestbak", "Orkestbak", "in the orchestra pit", "Orchestra pit"),
          R("op het balkon", "Balkon", "in the balcony", "Balcony"),
          R("in de loge", "Loge", "in the private box", "Box"),
          R("bij de artiesteningang", "Artiesteningang", "at the stage door", "Stage door")],
        nl: { title: "Het doek valt", victim: "De hoofdrolspeler", verb: "lag", culprit: "dader",
              intro: "Na de première wordt de hoofdrolspeler dood gevonden. Het applaus klonk nog door de zaal. Wie is de dader?" },
        en: { title: "The final curtain", victim: "The leading actor", culprit: "murderer",
              intro: "After the premiere the leading actor is found dead, with the applause still ringing. Who is the murderer?" } },
      { id: "eiland", icon: "🏝️", rooms: [
          R("in de villa", "Villa", "in the villa", "Villa"),
          R("in de vuurtoren", "Vuurtoren", "in the lighthouse", "Lighthouse"),
          R("op het strand", "Strand", "on the beach", "Beach"),
          R("in de haven", "Haven", "in the harbour", "Harbour"),
          R("in het bos", "Bos", "in the woods", "Woods"),
          R("in het botenhuis", "Botenhuis", "in the boathouse", "Boathouse"),
          R("op de klif", "Klif", "on the cliff", "Cliff"),
          R("in de grot", "Grot", "in the cave", "Cave")],
        nl: { title: "Moord op het eiland", victim: "De miljonair", verb: "lag", culprit: "dader",
              intro: "Zeven gasten zijn uitgenodigd op een privé-eiland. De boot komt pas morgen. Vannacht is de miljonair vermoord. Wie deed het?" },
        en: { title: "Murder on the island", victim: "The millionaire", culprit: "murderer",
              intro: "Seven guests were invited to a private island. The boat won't come until tomorrow. Tonight the millionaire was killed. Who did it?" } },
    ],
  };

  // Per niveau: roostergrootte, aantal kamers, verhaalgroep, soorten aanwijzingen en moeilijkheid.
  const CFG = [
    { n: 4, rooms: 3, tier: "kids",  types: ["room", "on", "next", "edge"],                each: true },
    { n: 4, rooms: 4, tier: "kids",  types: ["room", "on", "next", "edge"],                each: true },
    { n: 5, rooms: 5, tier: "mid",   types: ["room", "notRoom", "on", "next", "edge"] },
    { n: 6, rooms: 6, tier: "adult", types: ["room", "notRoom", "on", "next", "edge", "alone"], minimize: true },
    { n: 7, rooms: 7, tier: "adult", types: ["room", "notRoom", "on", "next", "edge", "alone"], minimize: true, weak: true },
  ];

  const L = () => TXT[P.lang] || TXT.nl;
  const S = (pz) => pz.story[P.lang] || pz.story.nl;
  const ROOM = (pz, rm) => pz.story.rooms[pz.roomIdx[rm]];
  const isBlocked = (o) => !!o && !OBJ[o].free;

  /* ---------------- Generator ---------------- */

  function neighbours(i, n) {
    const r = (i / n) | 0, c = i % n, out = [];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  /** Verdeel het rooster in k aaneengesloten kamers (groeien vanuit willekeurige zaadjes). */
  function makeRooms(n, k, rand) {
    const room = Array(n * n).fill(-1), size = Array(k).fill(1);
    P.shuffle([...Array(n * n).keys()], rand).slice(0, k).forEach((s, i) => (room[s] = i));
    let left = n * n - k;
    while (left > 0) {
      // Laat de kleinste kamer die nog kan groeien eerst groeien → evenwichtiger kamers.
      const order = [...Array(k).keys()].sort((a, b) => size[a] - size[b] + (rand() - 0.5));
      let grown = false;
      for (const rm of order) {
        const edge = [];
        for (let i = 0; i < n * n; i++) if (room[i] === rm) neighbours(i, n).forEach((j) => room[j] === -1 && edge.push(j));
        if (!edge.length) continue;
        room[edge[Math.floor(rand() * edge.length)]] = rm;
        size[rm]++; left--; grown = true;
        break;
      }
      if (!grown) return null;
    }
    return size.every((s) => s >= 2) ? room : null;
  }

  function holds(cl, i, pz) {
    const n = pz.n, r = (i / n) | 0, c = i % n;
    switch (cl.t) {
      case "room": return pz.rooms[i] === cl.a;
      case "notRoom": return pz.rooms[i] !== cl.a;
      case "on": return pz.obj[i] === cl.a;
      case "next": return neighbours(i, n).some((j) => pz.obj[j] === cl.a);
      case "edge": return cl.a === "top" ? r === 0 : cl.a === "bottom" ? r === n - 1 : cl.a === "left" ? c === 0 : c === n - 1;
      case "row": return r === cl.a;
      case "col": return c === cl.a;
      default: return true; // "alone" wordt aan het eind gecontroleerd
    }
  }

  /** Per persoon de vakjes die nog kunnen volgens zijn eigen aanwijzingen. */
  function candidates(pz, clues) {
    const n = pz.n;
    // Per aanwijzing één keer uitrekenen welke vakjes kloppen (snel bij herhaald tellen).
    const cache = pz._masks || (pz._masks = new WeakMap());
    const maskOf = (c) => {
      let m = cache.get(c);
      if (!m) { m = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) m[i] = holds(c, i, pz) ? 1 : 0; cache.set(c, m); }
      return m;
    };
    const cand = [];
    for (let p = 0; p < n; p++) {
      const masks = clues.filter((c) => c.p === p && c.t !== "alone").map(maskOf);
      cand[p] = [];
      for (let i = 0; i < n * n; i++) {
        if (isBlocked(pz.obj[i])) continue;
        let ok = true;
        for (const m of masks) if (!m[i]) { ok = false; break; }
        if (ok) cand[p].push(i);
      }
    }
    return cand;
  }

  /** Snelle schatting van hoeveel ruimte er nog is (som van log-aantallen kandidaten). */
  function looseness(pz, clues) {
    return candidates(pz, clues).reduce((s, c) => s + Math.log(c.length + 1e-9), 0);
  }

  /** Aantal oplossingen (tot `cap`) voor deze aanwijzingen. */
  function countSolutions(pz, clues, cap) {
    const n = pz.n;
    const cand = candidates(pz, clues);
    const order = [...Array(n).keys()].sort((a, b) => cand[a].length - cand[b].length);
    const alone = clues.filter((c) => c.t === "alone").map((c) => c.p);
    const usedR = Array(n).fill(false), usedC = Array(n).fill(false), at = Array(n);
    let count = 0;
    (function rec(k) {
      if (k === n) {
        for (const p of alone) for (let q = 0; q < n; q++) if (q !== p && pz.rooms[at[q]] === pz.rooms[at[p]]) return false;
        return ++count >= cap;
      }
      const p = order[k];
      for (const i of cand[p]) {
        const r = (i / n) | 0, c = i % n;
        if (usedR[r] || usedC[c]) continue;
        usedR[r] = usedC[c] = true; at[p] = i;
        if (rec(k + 1)) return true;
        usedR[r] = usedC[c] = false;
      }
      return false;
    })(0);
    return count;
  }

  function cluePool(pz, cfg) {
    const n = pz.n, victim = n - 1, pool = [];
    const want = (ty) => cfg.types.includes(ty);
    for (let p = 0; p < n; p++) {
      const i = pz.sol.cells[p], r = (i / n) | 0, c = i % n;
      if (want("room")) pool.push({ t: "room", p, a: pz.rooms[i] });
      if (want("notRoom")) for (let rm = 0; rm < pz.roomIdx.length; rm++) if (rm !== pz.rooms[i]) pool.push({ t: "notRoom", p, a: rm });
      if (want("on") && pz.obj[i]) pool.push({ t: "on", p, a: pz.obj[i] });
      if (want("next")) [...new Set(neighbours(i, n).map((j) => pz.obj[j]).filter(Boolean))].forEach((o) => pool.push({ t: "next", p, a: o }));
      if (want("edge")) {
        if (r === 0) pool.push({ t: "edge", p, a: "top" });
        if (r === n - 1) pool.push({ t: "edge", p, a: "bottom" });
        if (c === 0) pool.push({ t: "edge", p, a: "left" });
        if (c === n - 1) pool.push({ t: "edge", p, a: "right" });
      }
      if (want("alone") && p !== victim) {
        const shared = pz.sol.cells.some((j, q) => q !== p && pz.rooms[j] === pz.rooms[i]);
        if (!shared) pool.push({ t: "alone", p });
      }
    }
    return pool;
  }

  function makeClues(pz, cfg, rand) {
    const CAP = 400; // boven dit aantal oplossingen kiezen we op een snelle schatting
    const pool = P.shuffle(cluePool(pz, cfg), rand);
    const clues = [];
    let cnt = countSolutions(pz, clues, CAP);
    let guard = 0;
    while (cnt > 1) {
      if (++guard > 60) return null;
      if (!pool.length) {
        // Vangnet: geen gewone aanwijzing helpt meer → geef van een twijfelgeval de rij of kolom.
        const p = Math.floor(rand() * pz.n), i = pz.sol.cells[p];
        const extra = rand() < 0.5 ? { t: "row", p, a: (i / pz.n) | 0 } : { t: "col", p, a: i % pz.n };
        if (!clues.some((c) => c.t === extra.t && c.p === p)) { clues.push(extra); cnt = countSolutions(pz, clues, CAP); }
        continue;
      }
      // Probeer een handvol aanwijzingen en kies er een die het aantal mogelijkheden verkleint.
      const tries = [];
      const coarse = cnt >= CAP;
      const base = coarse ? looseness(pz, clues) : 0;
      for (let k = 0; k < Math.min(8, pool.length); k++) {
        const next = [...clues, pool[k]];
        // Veel oplossingen: vergelijk op schatting (hoeveel ruimte valt weg). Weinig: exact tellen.
        tries.push(coarse ? { k, c: looseness(pz, next) - base + CAP, coarse } : { k, c: countSolutions(pz, next, cnt) });
      }
      const useful = tries.filter((x) => x.c < cnt);
      if (!useful.length) { pool.splice(0, Math.min(8, pool.length)); continue; }
      let pick;
      if (cfg.weak) {
        // Moeilijk: liever een zwakke aanwijzing (niet de sterkste), dat geeft meer puzzelwerk.
        useful.sort((a, b) => b.c - a.c);
        pick = useful[Math.floor(rand() * Math.min(3, useful.length))];
      } else {
        useful.sort((a, b) => a.c - b.c);
        pick = useful[0];
      }
      clues.push(pool[pick.k]);
      pool.splice(pick.k, 1);
      cnt = countSolutions(pz, clues, CAP);
    }
    if (cfg.minimize) {
      // Overbodige aanwijzingen weghalen: elke aanwijzing is dan echt nodig.
      for (const c of P.shuffle(clues.slice(), rand)) {
        const rest = clues.filter((x) => x !== c);
        if (countSolutions(pz, rest, 2) === 1) clues.splice(clues.indexOf(c), 1);
      }
    }
    if (cfg.each) {
      // Makkelijk: iedereen krijgt minstens één aanwijzing.
      for (let p = 0; p < pz.n; p++) if (!clues.some((c) => c.p === p)) clues.push({ t: "room", p, a: pz.rooms[pz.sol.cells[p]] });
    }
    return clues;
  }

  function generate(cfg, rand) {
    const n = cfg.n;
    // Verhaal kiezen (vast per puzzelnummer) met de meubels die bij die plek passen.
    const tier = STORIES[cfg.tier];
    const story = tier[Math.floor(rand() * tier.length)];
    const allowed = story.objects || Object.keys(OBJ);
    const blocked = BLOCKED.filter((o) => allowed.includes(o)), free = FREE.filter((o) => allowed.includes(o));
    for (let attempt = 0; attempt < 60; attempt++) {
      const rooms = makeRooms(n, cfg.rooms, rand);
      if (!rooms) continue;
      const roomIdx = P.shuffle([...story.rooms.keys()], rand).slice(0, cfg.rooms);
      const obj = Array(n * n).fill(null);
      for (let i = 0; i < n * n; i++) {
        const x = rand();
        if (x < 0.16) obj[i] = blocked[Math.floor(rand() * blocked.length)];
        else if (x < 0.34) obj[i] = free[Math.floor(rand() * free.length)];
      }
      // Oplossing: één persoon per rij en kolom, niet op een geblokkeerd vakje,
      // en precies één verdachte samen met het slachtoffer (laatste persoon) in een kamer.
      let sol = null;
      for (let k = 0; k < 200 && !sol; k++) {
        const cells = P.shuffle([...Array(n).keys()], rand).map((c, r) => r * n + c);
        if (cells.some((i) => isBlocked(obj[i]))) continue;
        P.shuffle(cells, rand);
        const vRoom = rooms[cells[n - 1]];
        const withVictim = cells.slice(0, n - 1).map((i, p) => (rooms[i] === vRoom ? p : -1)).filter((p) => p >= 0);
        if (withVictim.length !== 1) continue;
        sol = { cells, culprit: withVictim[0] };
      }
      if (!sol) continue;
      const pz = { n, rooms, obj, roomIdx, story, sol, cfg };
      const clues = makeClues(pz, cfg, rand);
      if (!clues) continue;
      // "Niet in de keuken" is overbodig als al bekend is in welke kamer iemand was.
      for (let k = clues.length - 1; k >= 0; k--) {
        const c = clues[k];
        if (c.t === "notRoom" && clues.some((x) => x.t === "room" && x.p === c.p)) clues.splice(k, 1);
      }
      clues.sort((a, b) => a.p - b.p);
      pz.clues = clues;
      return pz;
    }
    throw new Error("Geen speurpuzzel gevonden");
  }

  /* ---------------- Tekst ---------------- */

  const personName = (pz, p) => (p === pz.n - 1 ? S(pz).victim : L().names[p]);
  const roomIn = (pz, rm) => (P.lang === "en" ? ROOM(pz, rm).en : ROOM(pz, rm).nl);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  function clueText(pz, cl) {
    const nm = personName(pz, cl.p), victim = cl.p === pz.n - 1, o = (k) => L().obj[k];
    const edgeNl = { top: "in de bovenste rij", bottom: "in de onderste rij", left: "in de linkerkolom", right: "in de rechterkolom" };
    const edgeEn = { top: "in the top row", bottom: "in the bottom row", left: "in the left column", right: "in the right column" };
    if (P.lang === "en") {
      switch (cl.t) {
        case "room": return `${nm} was ${roomIn(pz, cl.a)}.`;
        case "notRoom": return `${nm} was not ${roomIn(pz, cl.a)}.`;
        case "on": return victim ? `${nm} was on the ${o(cl.a)}.` : cl.a === "bed" ? `${nm} was lying in bed.` : `${nm} was sitting on a chair.`;
        case "next": return `${nm} was next to a ${o(cl.a)}.`;
        case "edge": return `${nm} was ${edgeEn[cl.a]}.`;
        case "alone": return `${nm} was alone in a room.`;
        case "row": return `${nm} was in row ${cl.a + 1} (counting from the top).`;
        case "col": return `${nm} was in column ${cl.a + 1} (counting from the left).`;
      }
    }
    const verb = victim ? S(pz).verb || "was" : "was";
    switch (cl.t) {
      case "room": return `${nm} ${verb} ${roomIn(pz, cl.a)}.`;
      case "notRoom": return `${nm} ${verb} niet ${roomIn(pz, cl.a)}.`;
      case "on": return victim ? `${nm} ${verb} op ${cl.a === "bed" ? "het bed" : "een stoel"}.` : cl.a === "bed" ? `${nm} lag in bed.` : `${nm} zat op een stoel.`;
      case "next": return `${nm} ${victim ? verb : "stond"} naast een ${o(cl.a)}.`;
      case "edge": return `${nm} ${verb} ${edgeNl[cl.a]}.`;
      case "alone": return `${nm} was helemaal alleen in een kamer.`;
      case "row": return `${nm} ${verb} in rij ${cl.a + 1} (van boven geteld).`;
      case "col": return `${nm} ${verb} in kolom ${cl.a + 1} (van links geteld).`;
    }
    return "";
  }

  /* ---------------- Bord (scherm én print) ---------------- */

  function objIcon(o) {
    const sp = el("span", "sp-obj" + (isBlocked(o) ? " blocked" : ""));
    if (OBJ[o].svg) sp.innerHTML = OBJ[o].svg; else sp.textContent = OBJ[o].emoji;
    sp.title = L().obj[o];
    return sp;
  }

  function token(pz, p) {
    if (p === pz.n - 1) return el("span", "sp-token victim", pz.story.icon);
    const tk = el("span", "sp-token", L().names[p][0]);
    tk.style.setProperty("--h", (p * 360) / (pz.n - 1) + 15);
    return tk;
  }

  function buildBoard(pz, cls) {
    const n = pz.n;
    const g = el("div", "sp-grid " + (cls || ""));
    g.style.setProperty("--n", n);
    const labelled = new Set();
    const cells = [];
    for (let i = 0; i < n * n; i++) {
      const r = (i / n) | 0, c = i % n, rm = pz.rooms[i];
      const d = el("div", "sp-cell");
      d.style.setProperty("--hue", HUES[pz.roomIdx[rm] % HUES.length]);
      if (c < n - 1 && pz.rooms[i + 1] !== rm) d.classList.add("br");
      if (r < n - 1 && pz.rooms[i + n] !== rm) d.classList.add("bb");
      if (!labelled.has(rm)) { labelled.add(rm); d.append(el("span", "sp-room", P.lang === "en" ? ROOM(pz, rm).enL : ROOM(pz, rm).nlL)); }
      if (pz.obj[i]) d.append(objIcon(pz.obj[i]));
      d.append(el("span", "sp-slot"));
      g.append(d);
      cells.push(d);
    }
    return { g, cells };
  }

  function suspectList(pz, onPick) {
    const ul = el("ul", "sp-list");
    const items = [];
    for (let p = 0; p < pz.n; p++) {
      const li = el("li");
      const head = el("div", "sp-head");
      head.append(token(pz, p), el("strong", null, personName(pz, p)));
      li.append(head);
      const mine = pz.clues.filter((c) => c.p === p);
      const ol = el("ul", "sp-clues");
      mine.forEach((c) => ol.append(el("li", null, clueText(pz, c))));
      if (!mine.length) ol.append(el("li", "none", P.lang === "en" ? "No clue." : "Geen aanwijzing."));
      li.append(ol);
      if (onPick) li.addEventListener("click", () => onPick(p));
      ul.append(li);
      items.push(li);
    }
    return { ul, items };
  }

  function rules(pz) {
    const s = S(pz), v = s.victim.charAt(0).toLowerCase() + s.victim.slice(1);
    const rule = P.lang === "en"
      ? `The ${s.culprit} is the only person who was in a room with ${v}.`
      : `De ${s.culprit} is de enige die samen met ${v} in een kamer was.`;
    const hasBed = !pz.story.objects || pz.story.objects.includes("bed");
    return [t("spRule1"), t(hasBed ? "spRule2" : "spRule2NoBed"), rule];
  }

  /* ---------------- Interactief ---------------- */

  function mount(root, pz, opts) {
    const n = pz.n, victim = n - 1;
    const place = Array(n).fill(-1);
    const marks = new Set(), wrong = new Set();
    const pnotes = Array.from({ length: n * n }, () => new Set()); // notities: wie stond hier misschien?
    const hintCells = new Set();
    let sel = 0, started = false, solved = false, noteMode = false, pending = null;

    root.innerHTML = "";
    const wrap = el("div", "sp");
    const board = el("div", "sp-board");
    const story = el("div", "sp-story");
    story.append(el("h2", null, pz.story.icon + " " + S(pz).title), el("p", null, S(pz).intro));
    const { g, cells } = buildBoard(pz);
    const tools = el("div", "tools-slot");
    const noteBtn = el("button", "btn sm sp-notebtn", "✏️ " + t("notes"));
    noteBtn.title = HX().notesHelp;
    noteBtn.onclick = () => { noteMode = !noteMode; render(); };
    const noteRow = el("div", "sp-noterow");
    noteRow.append(noteBtn, el("span", "sp-notehelp", HX().notesHelp));
    const hint = P.hintBox();
    board.append(story, g, noteRow, hint.el, tools);

    const side = el("div", "sp-side");
    side.append(el("h3", null, t("spSuspects")));
    const { ul, items } = suspectList(pz, (p) => { sel = sel === p ? null : p; render(); });
    side.append(ul);
    const accuse = el("div", "sp-accuse");
    side.append(accuse);
    const rulesBox = el("div", "sp-rules");
    rules(pz).forEach((r) => rulesBox.append(el("p", null, r)));
    rulesBox.append(el("p", null, t("spHow")));
    side.append(rulesBox);

    wrap.append(board, side);
    root.append(wrap);

    function start() { if (!started) { started = true; opts.onStart && opts.onStart(); } }
    const toast = (msg) => opts.toast && opts.toast(msg);

    cells.forEach((d, i) => d.addEventListener("click", () => {
      if (solved) return;
      hintCells.clear();
      const occupant = place.indexOf(i);
      if (noteMode) {
        // Notitie: klein rondje van de gekozen persoon, of zonder persoon een ✗.
        if (occupant >= 0) return;
        if (isBlocked(pz.obj[i])) { flash(d); return; }
        start();
        if (sel !== null) { pnotes[i].has(sel) ? pnotes[i].delete(sel) : pnotes[i].add(sel); marks.delete(i); }
        else marks.has(i) ? marks.delete(i) : marks.add(i);
        return render();
      }
      if (sel !== null) {
        if (isBlocked(pz.obj[i])) { flash(d); return; }
        start();
        if (occupant >= 0 && occupant !== sel) place[occupant] = -1;
        place[sel] = i;
        marks.delete(i);
        wrong.delete(sel);
        clearNotes(sel, i);
        // Daarna automatisch de volgende die nog geen plek heeft.
        const next = place.findIndex((c) => c < 0);
        sel = next >= 0 ? next : null;
      } else if (occupant >= 0) {
        place[occupant] = -1;
        sel = occupant;
      } else if (!isBlocked(pz.obj[i])) {
        marks.has(i) ? marks.delete(i) : marks.add(i);
      }
      render();
    }));

    /** Iemand staat vast: zijn notities verdwijnen, net als notities van anderen in dezelfde rij of kolom. */
    function clearNotes(p, i) {
      const r = (i / n) | 0, c = i % n;
      pnotes[i].clear();
      pnotes.forEach((s, j) => { s.delete(p); if (((j / n) | 0) === r || j % n === c) s.clear(); });
    }

    function flash(d) { d.classList.remove("nope"); void d.offsetWidth; d.classList.add("nope"); }

    function conflicts() {
      const bad = new Set();
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
        if (place[a] < 0 || place[b] < 0) continue;
        if (((place[a] / n) | 0) === ((place[b] / n) | 0) || place[a] % n === place[b] % n) { bad.add(a); bad.add(b); }
      }
      return bad;
    }

    function render() {
      const bad = conflicts();
      cells.forEach((d, i) => {
        const slot = d.querySelector(".sp-slot");
        slot.innerHTML = "";
        const p = place.indexOf(i);
        d.classList.toggle("has-token", p >= 0 || (!marks.has(i) && pnotes[i].size > 0));
        if (p >= 0) {
          const tk = token(pz, p);
          if (bad.has(p)) tk.classList.add("conflict");
          if (wrong.has(p)) tk.classList.add("wrong");
          slot.append(tk);
        } else if (marks.has(i)) slot.append(el("span", "sp-mark", "✗"));
        else if (pnotes[i].size) {
          const box = el("span", "sp-pnotes");
          [...pnotes[i]].sort((a, b) => a - b).forEach((q) => { const tk = token(pz, q); tk.classList.add("mini"); box.append(tk); });
          slot.append(box);
        }
        d.classList.toggle("target", sel !== null && !isBlocked(pz.obj[i]));
        d.classList.toggle("hint", hintCells.has(i));
      });
      noteBtn.classList.toggle("on", noteMode);
      wrap.classList.toggle("noting", noteMode);
      items.forEach((li, p) => {
        li.classList.toggle("on", sel === p);
        li.classList.toggle("placed", place[p] >= 0);
      });
      renderAccuse();
    }

    function renderAccuse() {
      accuse.innerHTML = "";
      if (solved) {
        accuse.append(el("p", "sp-verdict", t("spVerdict", { name: L().names[pz.sol.culprit], who: S(pz).culprit })));
        return;
      }
      if (place.some((c) => c < 0)) return;
      accuse.append(el("h3", null, t("spWho", { who: S(pz).culprit })));
      const row = el("div", "sp-accuse-row");
      for (let p = 0; p < victim; p++) {
        const b = el("button", "btn sm");
        b.append(token(pz, p), " " + L().names[p]);
        b.onclick = () => accuseP(p);
        row.append(b);
      }
      accuse.append(row);
    }

    const allRight = () => place.every((c, p) => c === pz.sol.cells[p]);

    function accuseP(p) {
      if (!allRight()) return toast(t("spNotYet"));
      if (p !== pz.sol.culprit) { opts.onHint && opts.onHint(1); return toast(t("spWrongSuspect")); }
      finish();
    }

    function finish() {
      solved = true;
      wrap.classList.add("solved");
      sel = null;
      render();
      opts.onSolved && opts.onSolved();
    }

    /**
     * Zoekt de eenvoudigste volgende redenering, zoals een mens die zou doen:
     * 1) staat er iemand verkeerd?  2) kan iemand nog maar op één plek?
     * 3) kan in een rij of kolom nog maar één persoon staan?  4) anders: wie heeft de minste mogelijkheden?
     */
    function explain() {
      const X = HX(), name = (p) => (p === victim ? personName(pz, p).replace(/^./, (ch) => ch.toLowerCase()) : personName(pz, p));
      const bad = place.findIndex((c, p) => c >= 0 && c !== pz.sol.cells[p]);
      if (bad >= 0) return { msg: X.wrong(name(bad)), cells: [place[bad]], wrong: bad, sel: bad };
      const open = [...Array(n).keys()].filter((p) => place[p] < 0);
      if (!open.length) return null;
      const usedR = new Set(), usedC = new Set();
      place.forEach((c) => { if (c >= 0) { usedR.add((c / n) | 0); usedC.add(c % n); } });
      const cand = candidates(pz, pz.clues);
      const free = (i) => !usedR.has((i / n) | 0) && !usedC.has(i % n) && place.indexOf(i) < 0;
      const opt = {};
      open.forEach((p) => (opt[p] = cand[p].filter(free)));
      const why = (p) => pz.clues.filter((c) => c.p === p && c.t !== "alone").map((c) => "“" + clueText(pz, c) + "”").join(" ");
      const taken = usedR.size ? X.taken : "";
      // 2) Nog maar één plek
      for (const p of open) if (opt[p].length === 1) {
        return { msg: X.single(name(p), why(p), taken), cells: opt[p], place: { p, i: opt[p][0] }, sel: p };
      }
      // 3) Rij of kolom met nog maar één kandidaat
      for (const [kind, key] of [["row", (i) => (i / n) | 0], ["col", (i) => i % n]]) {
        for (let k = 0; k < n; k++) {
          if ((kind === "row" ? usedR : usedC).has(k)) continue;
          const who = open.filter((p) => opt[p].some((i) => key(i) === k));
          if (who.length === 1) {
            const p = who[0], line = [];
            for (let j = 0; j < n; j++) line.push(kind === "row" ? k * n + j : j * n + k);
            return { msg: X.line(kind, k + 1, name(p)), cells: line, place: { p, i: pz.sol.cells[p] }, sel: p };
          }
        }
      }
      // 4) Wie heeft de minste mogelijkheden?
      const p = open.slice().sort((a, b) => opt[a].length - opt[b].length)[0];
      return { msg: X.few(name(p), opt[p].length), cells: opt[p], place: { p, i: pz.sol.cells[p] }, sel: p };
    }

    render();

    return {
      tools,
      actions: [
        { id: "check", label: t("check"), run() {
          let bad = 0;
          const before = wrong.size;
          place.forEach((c, p) => { if (c >= 0 && c !== pz.sol.cells[p]) { wrong.add(p); bad++; } });
          render();
          if (wrong.size > before) opts.onHint && opts.onHint(wrong.size - before); // elke nieuw aangewezen fout kost punten, net als een hint
          return bad ? t("nWrong", { n: bad }) : place.includes(-1) ? t("soFarGood") : t("allGood");
        } },
        { id: "hint", label: t("hint"), run() {
          start();
          // Tweede keer op Hint: de uitgelegde stap echt uitvoeren.
          if (pending && place[pending.p] !== pending.i) {
            const { p, i } = pending;
            const other = place.indexOf(i);
            if (other >= 0 && other !== p) place[other] = -1;
            place[p] = i;
            wrong.delete(p);
            clearNotes(p, i);
            pending = null; hintCells.clear(); hint.clear();
            opts.onHint && opts.onHint(1);
            sel = place.findIndex((c) => c < 0);
            if (sel < 0) sel = null;
            return render();
          }
          const step = explain();
          if (!step) return t("spWho", { who: S(pz).culprit });
          hintCells.clear();
          step.cells.forEach((c) => hintCells.add(c));
          pending = step.place || null;
          if (step.wrong !== undefined) wrong.add(step.wrong);
          if (step.sel !== undefined) sel = step.sel;
          hint.show(step.msg);
          opts.onHint && opts.onHint(1);
          render();
        } },
        { id: "all", label: t("solution"), confirm: t("confirmAll"), run() {
          opts.onRevealAll && opts.onRevealAll();
          pz.sol.cells.forEach((c, p) => (place[p] = c));
          wrong.clear();
          finish();
        } },
        { id: "clear", label: t("clear"), confirm: t("confirmClear"), ghost: true, run() {
          place.fill(-1); marks.clear(); wrong.clear(); pnotes.forEach((x) => x.clear());
          hintCells.clear(); pending = null; hint.clear(); sel = 0; render();
        } },
      ],
    };
  }

  /* ---------------- Print ---------------- */

  function renderPrint(root, pz, opts) {
    root.innerHTML = "";
    const page = el("div", "print-page");
    page.append(P.printHeader(pz.story.icon + " " + S(pz).title, opts.subtitle, true));
    page.append(el("p", "prule", S(pz).intro));
    const wrap = el("div", "sp-print");
    wrap.append(buildBoard(pz, "print").g);
    const side = el("div");
    side.append(suspectList(pz).ul);
    wrap.append(side);
    page.append(wrap);
    rules(pz).forEach((r) => page.append(el("p", "prule", r)));
    page.append(el("p", "sp-answer", cap(S(pz).culprit) + ": ____________________"));
    root.append(page);

    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle));
      const { g, cells } = buildBoard(pz, "print small");
      pz.sol.cells.forEach((c, p) => cells[c].querySelector(".sp-slot").append(token(pz, p)));
      p2.append(g, el("p", "sp-answer", t("spVerdict", { name: L().names[pz.sol.culprit], who: S(pz).culprit })));
      root.append(p2);
    }
  }

  P.register({
    id: "speur",
    label: { nl: "Speurpuzzel", en: "Detective" },
    targets: [120, 240, 420, 720, 1080],
    create({ level, seed }) {
      const cfg = CFG[level - 1];
      return Object.assign(generate(cfg, P.rng(seed)), { seed });
    },
    summary: (pz) => `${pz.n}×${pz.n} · ${pz.cfg.rooms} ${P.lang === "en" ? "rooms" : "kamers"}`,
    mount,
    renderPrint,
  });

  // Voor tests
  P.speur = { countSolutions };
})();
