/*
 * Puzzeltype "Speurpuzzel": een detectivepuzzel op een plattegrond.
 * - Het gebouw heeft elke keer een andere vorm (vierkant, met een hap eruit, met een binnenplaats…)
 *   en een andere indeling (rechte kamers, L-vormen, een gang, een middenkamer of grillig).
 * - Elke locatie heeft eigen voorwerpen.
 * - In elke rij en elke kolom staat precies één persoon (of het "slachtoffer": taart, diamant…).
 * - Op sommige voorwerpen kan niemand staan (plant, kast), op andere wel (stoel, bed).
 * - "Naast" een voorwerp betekent altijd: direct ernaast én in dezelfde kamer.
 * - Met de aanwijzingen zet je iedereen op de juiste plek.
 * - De dader is de enige die samen met het slachtoffer in een kamer was.
 * Elke puzzel heeft precies één oplossing (gecontroleerd met een oplosser).
 */
(function () {
  const P = window.Puzzel, t = P.t, el = P.el;

  /* ---------------- Inhoud ---------------- */

  const OBJ = {
    // free: hier kan iemand op of in. on/onEn: zinsdeel voor een persoon; at/atEn: voor het "slachtoffer".
    // Zonder "at" komt het slachtoffer daar nooit terecht (een taart zit niet op een paard).
    stoel:   { emoji: "🪑", nl: "stoel", en: "chair", free: true, on: "zat op een stoel", onEn: "was sitting on a chair", at: "op een stoel", atEn: "on a chair" },
    bed:     { emoji: "🛏️", nl: "bed", en: "bed", free: true, on: "lag in bed", onEn: "was lying in bed", at: "op het bed", atEn: "on the bed" },
    bank:    { emoji: "🛋️", nl: "bank", en: "sofa", free: true, on: "zat op de bank", onEn: "was sitting on the sofa", at: "op de bank", atEn: "on the sofa" },
    bad:     { emoji: "🛁", nl: "bad", en: "bath", free: true, on: "zat in bad", onEn: "was in the bath", at: "in het bad", atEn: "in the bath" },
    tent:    { emoji: "⛺", nl: "tent", en: "tent", free: true, on: "zat in een tentje", onEn: "was in a tent", at: "in een tentje", atEn: "in a tent" },
    kano:    { emoji: "🛶", nl: "kano", en: "canoe", free: true, on: "zat in een kano", onEn: "was sitting in a canoe", at: "in een kano", atEn: "in a canoe" },
    zwemband:{ emoji: "🛟", nl: "zwemband", en: "swim ring", free: true, on: "zat in een zwemband", onEn: "was sitting in a swim ring" },
    paard:   { emoji: "🐴", nl: "paard", en: "horse", free: true, on: "zat op een paard", onEn: "was sitting on a horse" },
    tractor: { emoji: "🚜", nl: "tractor", en: "tractor", free: true, on: "zat op een tractor", onEn: "was sitting on a tractor" },
    plant:   { emoji: "🪴", nl: "plant", en: "plant" },
    boom:    { emoji: "🌳", nl: "boom", en: "tree" },
    palm:    { emoji: "🌴", nl: "palmboom", en: "palm tree" },
    cactus:  { emoji: "🌵", nl: "cactus", en: "cactus" },
    rots:    { emoji: "🪨", nl: "rots", en: "rock" },
    hooi:    { emoji: "🌾", nl: "bos stro", en: "bundle of straw" },
    vat:     { emoji: "🛢️", nl: "vat", en: "barrel" },
    kist:    { emoji: "📦", nl: "kist", en: "crate" },
    koffer:  { emoji: "🧳", nl: "koffer", en: "suitcase" },
    rugzak:  { emoji: "🎒", nl: "rugzak", en: "backpack" },
    anker:   { emoji: "⚓", nl: "anker", en: "anchor", an: true },
    tv:      { emoji: "📺", nl: "televisie", en: "television" },
    computer:{ emoji: "🖥️", nl: "computer", en: "computer" },
    boeken:  { emoji: "📚", nl: "stapel boeken", en: "pile of books" },
    piano:   { emoji: "🎹", nl: "piano", en: "piano" },
    spiegel: { emoji: "🪞", nl: "spiegel", en: "mirror" },
    beeld:   { emoji: "🗿", nl: "standbeeld", en: "statue" },
    vaas:    { emoji: "🏺", nl: "vaas", en: "vase" },
    camera:  { emoji: "🎥", nl: "filmcamera", en: "film camera" },
    telescoop:{ emoji: "🔭", nl: "telescoop", en: "telescope" },
    den:     { emoji: "🌲", nl: "dennenboom", en: "pine tree" },
    sneeuwpop:{ emoji: "⛄", nl: "sneeuwpop", en: "snowman" },
    popcorn: { emoji: "🍿", nl: "popcornkar", en: "popcorn stand" },
    oven:    { emoji: "🍳", nl: "fornuis", en: "cooker" },
    taart:   { emoji: "🎂", nl: "bruidstaart", en: "wedding cake" },
    slee:    { emoji: "🛷", nl: "slee", en: "sledge", free: true, on: "zat op een slee", onEn: "was sitting on a sledge", at: "op een slee", atEn: "on a sledge" },
    lamp:    { emoji: "💡", nl: "lamp", en: "lamp" },
    // Voor kast en tafel bestaan geen duidelijke emoji's: eigen tekeningetjes in houtkleur.
    kast: { nl: "kast", en: "cupboard", svg: `<svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="2" width="16" height="18.5" rx="1.6" fill="#c08a55" stroke="#6e4524" stroke-width="1.2"/>
      <line x1="12" y1="2.6" x2="12" y2="19.9" stroke="#6e4524" stroke-width="1.1"/>
      <circle cx="10.3" cy="11.2" r="0.95" fill="#3d2410"/><circle cx="13.7" cy="11.2" r="0.95" fill="#3d2410"/>
      <rect x="5" y="20.5" width="2.2" height="1.8" fill="#6e4524"/><rect x="16.8" y="20.5" width="2.2" height="1.8" fill="#6e4524"/>
    </svg>` },
    tafel: { nl: "tafel", en: "table", svg: `<svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.8" y="7" width="20.4" height="3.2" rx="1" fill="#c08a55" stroke="#6e4524" stroke-width="1.2"/>
      <rect x="4" y="10.2" width="2.3" height="10.6" fill="#a87446" stroke="#6e4524" stroke-width="1"/>
      <rect x="17.7" y="10.2" width="2.3" height="10.6" fill="#a87446" stroke="#6e4524" stroke-width="1"/>
      <rect x="6.3" y="13.2" width="11.4" height="1.6" fill="#a87446"/>
    </svg>` },
  };
  // Welke voorwerpen horen bij welke locatie (per puzzel kiest de generator er een paar).
  const THINGS = {
    taart: "plant kast tafel tv lamp stoel bed bank bad",       cadeau: "plant kast tafel tv lamp stoel bed bank bad",
    knuffel: "plant kast tafel boeken computer rugzak stoel bank", bal: "kast tafel rugzak boom lamp stoel bank",
    papegaai: "boom rots cactus plant tafel stoel",             zwembril: "palm kast tafel rugzak plant stoel zwemband",
    ei: "boom hooi vat kist tafel stoel paard tractor",         snoep: "boom rots tafel kist rugzak stoel bed tent kano",
    diamant: "plant kast tafel boeken piano lamp stoel bed bank", landhuis: "plant kast tafel boeken piano lamp stoel bed bank",
    schilderij: "beeld plant tafel kast vaas stoel bank",       schatkaart: "kist vat anker tafel stoel bed kano",
    maansteen: "computer plant kist telescoop kast stoel bed",  hoed: "kist tafel vat spiegel kast stoel bed paard",
    script: "lamp computer spiegel kast plant camera stoel bank", cruise: "plant tafel piano koffer lamp stoel bed bad zwemband",
    kasteel: "beeld vat kist tafel kast stoel bed paard",       hotel: "plant koffer lamp tafel kast piano stoel bed bank bad",
    trein: "koffer tafel kast lamp boeken stoel bed bank",      chalet: "plant kast tafel lamp boeken stoel bed bank bad",
    theater: "piano spiegel kist kast beeld stoel bank",        eiland: "rots palm vat koffer kist stoel bed tent kano zwemband",
    ballon: "boom tafel rugzak popcorn lamp stoel bank paard",  wortel: "den rots kist tafel sneeuwpop stoel slee",
    bot: "beeld kast vaas plant computer rots stoel bank",      recept: "kast tafel vat kist plant oven stoel bank",
    bruiloft: "piano taart lamp plant beeld tafel stoel bank bad", safari: "cactus rots boom kist vat telescoop stoel bed tent",
  };

  // Per letter twee namen; per puzzel doen verschillende beginletters mee (die staan op de rondjes).
  const NAMES = {
    nl: ["Anna Amir", "Bram Bo", "Chris Carlijn", "Daan Dewi", "Eva Emre", "Fleur Finn", "Gijs Guusje", "Hanna Hugo", "Iris Ilias", "Jip Julia",
         "Kees Kim", "Lotte Lars", "Mila Mees", "Noor Nick", "Olaf Olivia", "Pim Puck", "Ravi Roos", "Sem Sara", "Tess Tim", "Vera Victor", "Wout Willemijn"],
    en: ["Alice Amir", "Ben Bella", "Chloe Charlie", "Dan Daisy", "Emma Ethan", "Finn Freya", "Grace George", "Hannah Hugo", "Iris Isaac", "Jack Julia",
         "Katie Kai", "Lucy Leo", "Mia Max", "Nora Nick", "Oscar Olivia", "Poppy Pete", "Ravi Rose", "Sam Sarah", "Tess Tim", "Vera Victor", "Will Wendy"],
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
      { id: "knuffel", icon: "🧸", rooms: [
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
      { id: "bal", icon: "⚽", rooms: [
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
      { id: "papegaai", icon: "🦜", rooms: [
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
      { id: "zwembril", icon: "🥽", rooms: [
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
      { id: "ei", icon: "🥚", rooms: [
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
      { id: "ballon", icon: "🎈", rooms: [
          R("in de achtbaan", "Achtbaan", "on the roller coaster", "Coaster"),
          R("in het reuzenrad", "Reuzenrad", "on the big wheel", "Big wheel"),
          R("in het spookhuis", "Spookhuis", "in the haunted house", "Haunted house"),
          R("bij de botsauto's", "Botsauto's", "at the bumper cars", "Bumper cars"),
          R("bij de snoepkraam", "Snoepkraam", "at the sweet stall", "Sweets"),
          R("bij de draaimolen", "Draaimolen", "at the merry-go-round", "Carousel"),
          R("bij de waterbaan", "Waterbaan", "at the log flume", "Log flume"),
          R("bij de ingang", "Ingang", "at the entrance", "Entrance")],
        nl: { title: "Wie heeft de ballon laten knappen?", victim: "De ballon", verb: "hing", culprit: "prikker", intro: "PANG! In het pretpark is de grootste ballon geknapt. Zoek uit waar iedereen was. Wie was er alleen bij de ballon?" },
        en: { title: "Who popped the balloon?", victim: "The balloon", culprit: "popper", intro: "BANG! The biggest balloon in the theme park has popped. Work out where everyone was. Who was alone with the balloon?" } },
      { id: "wortel", icon: "🥕", rooms: [
          R("op de ijsbaan", "IJsbaan", "on the ice rink", "Ice rink"),
          R("op de sleeheuvel", "Sleeheuvel", "on the sledging hill", "Sledging hill"),
          R("in de iglo", "Iglo", "in the igloo", "Igloo"),
          R("in de blokhut", "Blokhut", "in the log cabin", "Log cabin"),
          R("in het dennenbos", "Dennenbos", "in the pine woods", "Pine woods"),
          R("bij de chocomelkkraam", "Chocomelk", "at the hot chocolate stall", "Hot chocolate"),
          R("in de schuur", "Schuur", "in the shed", "Shed"),
          R("in de sneeuwtuin", "Sneeuwtuin", "in the snow garden", "Snow garden")],
        nl: { title: "Wie heeft de neus van de sneeuwpop?", victim: "De wortel", verb: "lag", culprit: "neuzendief", intro: "De sneeuwpop heeft geen neus meer! Iemand heeft de wortel gepakt. Wie was er alleen met de wortel?" },
        en: { title: "Who took the snowman's nose?", victim: "The carrot", culprit: "nose thief", intro: "The snowman has lost his nose! Someone took the carrot. Who was alone with the carrot?" } },
    ],
    mid: [
      { id: "diamant", icon: "💎", rooms: MANOR,
        nl: { title: "Wie heeft de diamant gestolen?", victim: "De diamant", verb: "lag", culprit: "dief",
              intro: "De kostbare diamant is weg uit het landhuis! Ontdek waar iedereen was en wie er alleen bij de diamant was." },
        en: { title: "Who stole the diamond?", victim: "The diamond", culprit: "thief",
              intro: "The precious diamond has vanished from the manor! Work out where everyone was and who was alone with it." } },
      { id: "schilderij", icon: "🖼️", rooms: [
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
      { id: "script", icon: "🎬", rooms: [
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
      { id: "bot", icon: "🦴", rooms: [
          R("in de dinozaal", "Dinozaal", "in the dinosaur hall", "Dino hall"),
          R("in de vlinderkas", "Vlinderkas", "in the butterfly house", "Butterflies"),
          R("in de mineralenkamer", "Mineralen", "in the mineral room", "Minerals"),
          R("in het lab", "Lab", "in the lab", "Lab"),
          R("in het planetarium", "Planetarium", "in the planetarium", "Planetarium"),
          R("in het archief", "Archief", "in the archive", "Archive"),
          R("in de kelder", "Kelder", "in the basement", "Basement"),
          R("in de binnentuin", "Binnentuin", "in the courtyard garden", "Garden")],
        nl: { title: "Wie heeft het dinosaurusbot gestolen?", victim: "Het dinosaurusbot", verb: "lag", culprit: "bottendief", intro: "Het skelet van de T. rex mist ineens een bot! Het museum zat op slot, dus de dief is nog binnen. Wie is het?" },
        en: { title: "Who stole the dinosaur bone?", victim: "The dinosaur bone", culprit: "bone thief", intro: "The T. rex skeleton is suddenly missing a bone! The museum was locked, so the thief is still inside. Who is it?" } },
      { id: "recept", icon: "📜", rooms: [
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("in de eetzaal", "Eetzaal", "in the dining room", "Dining room"),
          R("in de bakkerij", "Bakkerij", "in the bakery", "Bakery"),
          R("in de koelcel", "Koelcel", "in the cold store", "Cold store"),
          R("in de wijnkelder", "Wijnkelder", "in the wine cellar", "Wine cellar"),
          R("in de kruidentuin", "Kruidentuin", "in the herb garden", "Herb garden"),
          R("in het kantoor", "Kantoor", "in the office", "Office"),
          R("op het terras", "Terras", "on the terrace", "Terrace")],
        nl: { title: "Wie heeft het geheime recept?", victim: "Het recept", verb: "lag", culprit: "receptendief", intro: "Het geheime recept van de chef-kok is verdwenen, vlak voor de grote kookwedstrijd. Wie heeft het meegenomen?" },
        en: { title: "Who has the secret recipe?", victim: "The recipe", culprit: "recipe thief", intro: "The chef's secret recipe has vanished just before the big cooking contest. Who took it?" } },
    ],
    adult: [
      { id: "landhuis", icon: "🕯️", rooms: MANOR,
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
      { id: "theater", icon: "🎭", rooms: [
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
      { id: "bruiloft", icon: "💍", rooms: [
          R("in de feestzaal", "Feestzaal", "in the ballroom", "Ballroom"),
          R("in de kapel", "Kapel", "in the chapel", "Chapel"),
          R("in de rozentuin", "Rozentuin", "in the rose garden", "Rose garden"),
          R("in de bruidssuite", "Bruidssuite", "in the bridal suite", "Bridal suite"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("in de feesttent", "Feesttent", "in the marquee", "Marquee"),
          R("bij de vijver", "Vijver", "by the pond", "Pond"),
          R("in de garderobe", "Garderobe", "in the cloakroom", "Cloakroom")],
        nl: { title: "Tot de dood ons scheidt", victim: "De ceremoniemeester", verb: "lag", culprit: "dader", intro: "Tijdens het bruiloftsfeest gaat het licht uit. Als het weer aangaat, ligt de ceremoniemeester dood op de grond. Wie deed het?" },
        en: { title: "Till death do us part", victim: "The master of ceremonies", culprit: "murderer", intro: "During the wedding party the lights go out. When they come back on, the master of ceremonies lies dead. Who did it?" } },
      { id: "safari", icon: "🦁", rooms: [
          R("in de lodge", "Lodge", "in the lodge", "Lodge"),
          R("op de savanne", "Savanne", "on the savannah", "Savannah"),
          R("bij de drinkplaats", "Drinkplaats", "at the watering hole", "Watering hole"),
          R("op de uitkijkpost", "Uitkijkpost", "at the lookout", "Lookout"),
          R("in de garage", "Garage", "in the garage", "Garage"),
          R("in de keuken", "Keuken", "in the kitchen", "Kitchen"),
          R("bij het kampvuur", "Kampvuur", "by the campfire", "Campfire"),
          R("in de trofeeënkamer", "Trofeeën", "in the trophy room", "Trophies")],
        nl: { title: "De laatste safari", victim: "De gids", verb: "lag", culprit: "dader", intro: "Midden in de nacht klinkt er een schot in het safarikamp. De gids is dood. Een leeuw was het niet. Wie dan wel?" },
        en: { title: "The last safari", victim: "The guide", culprit: "murderer", intro: "In the middle of the night a shot rings out in the safari camp. The guide is dead. It wasn't a lion. Then who was it?" } },
    ],
  };

  // Per niveau: roostergrootte, aantal kamers, verhaalgroep, soorten aanwijzingen en moeilijkheid.
  // cap: sterker dan dit hoeft een aanwijzing niet te zijn; laag = meer zwakke aanwijzingen combineren.
  // shape: kans op een gebouw dat niet gewoon vierkant is. things: [voorwerpen waar je niet, waar je wel op kunt].
  const EASY = ["room", "on", "next", "edge", "window"];
  const MID = [...EASY, "notRoom", "with", "either", "roomHas", "size", "side", "notNext", "empty", "step", "some"];
  const HARD = [...MID, "alone", "roomNot", "floor", "count", "notWith", "withTrait", "notWindow"];
  const CFG = [
    { n: 4, rooms: [3, 3], tier: "kids",  types: EASY, each: true, cap: 9, shape: 0.35, things: [2, 1] },
    { n: 4, rooms: [3, 4], tier: "kids",  types: [...EASY, "with", "size", "roomHas"], each: true, cap: 9, shape: 0.4, things: [2, 2] },
    { n: 5, rooms: [4, 6], tier: "mid",   types: MID, cap: 1.8, shape: 0.65, things: [3, 2] },
    { n: 6, rooms: [5, 7], tier: "adult", types: HARD, minimize: true, cap: 1.2, shape: 0.7, things: [3, 2] },
    { n: 7, rooms: [6, 8], tier: "adult", types: HARD, minimize: true, cap: 0.8, shape: 0.75, things: [4, 3] },
  ];

  // Uiterlijk van de verdachten waar aanwijzingen over kunnen gaan ("iemand met een hoed").
  const TRAITS = {
    hoed:  { nl: "een hoed", en: "a hat" },
    bril:  { nl: "een bril", en: "glasses" },
    sjaal: { nl: "een sjaal", en: "a scarf" },
  };

  // Gebouwen die bij het verhaal passen (naast de gewone vormen).
  const THEME = { cruise: "schip", schatkaart: "schip", kasteel: "kantelen", eiland: "rond", maansteen: "plus", ballon: "rond", safari: "rond", schilderij: "tvorm", bot: "tvorm", theater: "trap" };

  /**
   * Vloer van een kamer, afgeleid van de naam. Buiten: gras, water, zand, sneeuw. Binnen: tegels of steen,
   * en voor gewone kamers steeds een andere vloer (planken, visgraat, tapijt…). h = kleur (tint), s = hoe fel.
   */
  const FLOOR_RULES = [
    ["snow", /ijsbaan|slee|iglo|sneeuw|dennenbos/, 205, 45], ["water", /meertje|haven|zwembad|diepe bad|pierenbad|glijbaan|vijver|waterbaan|drinkplaats/, 200, 85],
    ["sand", /strand|piste|savanne|kampvuur/, 42, 80], ["grass", /tuin|veld|ligweide|boomgaard|speelplaats|bos$|kinderboerderij|erf$|kas$/, 105, 50],
    ["stone", /kelder|kerker|grot|binnenplaats|klif|parkeerplaats|terras|ingang|garage|vuurtoren|kapel|trappenhuis|kruitkamer|uitkijkpost|toren/, 235, 16],
    ["tile", /keuken|badkamer|douches|lab$|kantine|kombuis|wasserij|kleedkamer|sauna|fitness|café|aquarium|koelcel|bakkerij|luchtsluis/, 185, 45],
  ];
  const INDOOR = [["plank", 28, 65], ["dots", 345, 60], ["herring", 45, 60], ["checker", 265, 45], ["stripe", 215, 55], ["plank", 14, 60], ["dots", 165, 45], ["herring", 320, 45]];
  const NO_WINDOW = /dek$|balkon|tribune|toneel|coulissen|gang$|kraaiennest|ruim$|achtbaan|reuzenrad|botsauto|draaimolen|kraam|loge|orkestbak|roer/;

  const OUTSIDE = ["grass", "water", "sand", "snow"];
  const INSIDE_ONLY = ["piano", "kast", "tv", "computer", "bad", "bed", "bank", "spiegel", "lamp", "oven", "boeken"];

  function floors(story, roomIdx) {
    const seen = {};
    let k = 0;
    return roomIdx.map((idx) => {
      const nl = story.rooms[idx].nl, rule = FLOOR_RULES.find((f) => f[1].test(nl));
      if (!rule) { const [kind, h, s] = INDOOR[k++ % INDOOR.length]; return { kind, h, s, windows: !NO_WINDOW.test(nl) }; }
      const again = seen[rule[0]] = (seen[rule[0]] || 0) + 1;       // tweede tegelvloer: iets andere tint
      return { kind: rule[0], h: rule[2] + (again - 1) * 28, s: rule[3], windows: rule[0] === "tile" };
    });
  }

  const S = (pz) => pz.story[P.lang] || pz.story.nl;
  const ROOM = (pz, rm) => pz.story.rooms[pz.roomIdx[rm]];
  const isBlocked = (o) => !!o && !OBJ[o].free;
  const OUT = -1;                                        // vakje buiten het gebouw
  const canStand = (pz, i) => pz.rooms[i] !== OUT && !isBlocked(pz.obj[i]);

  /* ---------------- Generator ---------------- */

  function neighbours(i, n) {
    const r = (i / n) | 0, c = i % n, out = [];
    if (r > 0) out.push(i - n);
    if (r < n - 1) out.push(i + n);
    if (c > 0) out.push(i - 1);
    if (c < n - 1) out.push(i + 1);
    return out;
  }

  /** Buren in dezelfde kamer: door een muur heen telt niet als "naast". */
  const roomNeighbours = (pz, i) => neighbours(i, pz.n).filter((j) => pz.rooms[j] === pz.rooms[i]);

  const int = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
  const pickOne = (list, rand) => list[Math.floor(rand() * list.length)];

  /** Vorm van het gebouw: welke vakjes liggen erbuiten? */
  function makeOutline(n, chance, rand, theme) {
    const out = Array(n * n).fill(false);
    if (rand() >= chance) return out;
    const cut = (r0, c0, h, w) => { for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) out[r * n + c] = true; };
    const big = Math.floor(n / 2);
    const corner = (k, h, w) => cut(k & 1 ? n - h : 0, k & 2 ? n - w : 0, h, w);
    const kind = n > 4 && theme && rand() < 0.6 ? theme
      : pickOne(n === 4 ? ["hoek", "hoek", "twee", "rond"] : ["hoek", "twee", "plus", "patio", "hap", "trap", "tvorm", "hvorm", "rond"], rand);
    if (kind === "hoek") {                               // L-vormig gebouw
      if (n === 4) corner(int(rand, 0, 3), 1, int(rand, 1, 2)); else corner(int(rand, 0, 3), int(rand, 1, big), int(rand, 2, big));
    } else if (kind === "twee") {                        // schuin tegenover elkaar een hoek eruit (Z-vorm)
      const k = int(rand, 0, 1), w = n > 4 ? int(rand, 1, 2) : 1;
      corner(k, 1, w); corner(3 - k, 1, w);
    } else if (kind === "plus") {
      const h = n > 6 ? int(rand, 1, 2) : 1, w = h === 1 && n > 5 ? 2 : 1;
      for (let k = 0; k < 4; k++) corner(k, h, w);
    } else if (kind === "rond") {                        // afgeronde hoeken
      for (let k = 0; k < 4; k++) if (n > 4 || k === 0 || k === 3) corner(k, 1, 1);
    } else if (kind === "schip") {                       // spitse voorkant aan één kant
      const right = rand() < 0.5, d = n > 5 ? 2 : 1;
      for (let j = 0; j < d; j++) for (const r of [j, n - 1 - j]) for (let x = 0; x < d - j; x++) out[r * n + (right ? n - 1 - x : x)] = true;
    } else if (kind === "kantelen") {                    // kasteelmuur met kantelen
      for (let c = 1; c < n - 1; c += 2) out[c] = true;
    } else if (kind === "trap") {                        // één hoek trapsgewijs eraf
      const k = int(rand, 0, 3), d = n > 5 ? 3 : 2;
      for (let j = 0; j < d; j++) corner(k, j + 1, d - j);
    } else if (kind === "tvorm") {
      const top = rand() < 0.5 ? 0 : 1, w = n > 6 ? 2 : 1, h = int(rand, 1, 2);
      corner(top, h, w); corner(top + 2, h, w);
    } else if (kind === "hvorm") {                       // een hap uit twee kanten
      const w = n % 2 ? 1 : 2, at = (n - w) / 2, flip = rand() < 0.5;
      if (flip) { cut(0, at, 1, w); cut(n - 1, at, 1, w); } else { cut(at, 0, w, 1); cut(at, n - 1, w, 1); }
    } else if (kind === "patio") {                       // open binnenplaats
      const d = n % 2 ? (n > 5 ? pickOne([1, 3], rand) : 1) : 2, at = (n - d) / 2;
      cut(at, at, d, d);
    } else {                                             // U-vorm: een hap uit één zijde
      const w = n > 6 ? int(rand, 1, 3) : n - 4, d = int(rand, 1, big), at = int(rand, 2, n - w - 2), side = int(rand, 0, 3);
      if (side === 0) cut(0, at, d, w); else if (side === 1) cut(n - d, at, d, w); else if (side === 2) cut(at, 0, w, d); else cut(at, n - d, w, d);
    }
    return out;
  }

  /** Splits een rechthoek met rechte muren in k rechthoeken: [r, c, h, w]. */
  function split(rects, k, rand) {
    rects = rects.slice();
    while (rects.length < k) {
      const can = rects.filter(([, , h, w]) => h * w >= 4 || Math.max(h, w) >= 4);
      if (!can.length) return null;
      can.sort((a, b) => b[2] * b[3] - a[2] * a[3]);
      const rc = can[rand() < 0.75 ? 0 : Math.min(1, can.length - 1)], [r, c, h, w] = rc;
      const down = h === w ? rand() < 0.5 : h > w, len = down ? h : w, min = (down ? w : h) === 1 ? 2 : 1;
      if (len < min * 2) return null;
      const a = int(rand, min, len - min);
      rects.splice(rects.indexOf(rc), 1, ...(down ? [[r, c, a, w], [r + a, c, h - a, w]] : [[r, c, h, a], [r, c + a, h, w - a]]));
    }
    return rects;
  }

  /** Vanuit zaadjes laten groeien: grillige kamers. */
  function grow(n, k, out, rand) {
    const room = out.map((o) => (o ? OUT : -2)), size = Array(k).fill(1);
    const cells = P.shuffle([...Array(n * n).keys()].filter((i) => !out[i]), rand);
    cells.slice(0, k).forEach((s, i) => (room[s] = i));
    let left = cells.length - k;
    while (left > 0) {
      // Laat de kleinste kamer die nog kan groeien eerst groeien → evenwichtiger kamers.
      const order = [...Array(k).keys()].sort((a, b) => size[a] - size[b] + (rand() - 0.5));
      let grown = false;
      for (const rm of order) {
        const edge = [];
        for (let i = 0; i < n * n; i++) if (room[i] === rm) neighbours(i, n).forEach((j) => room[j] === -2 && edge.push(j));
        if (!edge.length) continue;
        room[pickOne(edge, rand)] = rm;
        size[rm]++; left--; grown = true;
        break;
      }
      if (!grown) return null;
    }
    return room;
  }

  const LAYOUTS = {
    /** Rechte kamers, zoals op een echte plattegrond. */
    recht: (n, k, rand) => split([[0, 0, n, n]], k, rand),
    /** Een lange gang van muur tot muur, met kamers aan weerszijden. */
    gang(n, k, rand) {
      const at = int(rand, 1, n - 2), rest = split([[0, 0, at, n], [at + 1, 0, n - at - 1, n]], k - 1, rand);
      if (!rest) return null;
      const all = [...rest, [at, 0, 1, n]];
      return rand() < 0.5 ? all : all.map(([r, c, h, w]) => [c, r, w, h]);
    },
    /** Een kamer in het midden met de andere kamers eromheen. */
    midden(n, k, rand) {
      if (n < 5 || k < 5) return null;
      const h = int(rand, 2, n - 3), w = int(rand, 2, n - 3), r = int(rand, 1, n - h - 1), c = int(rand, 1, n - w - 1);
      const ring = rand() < 0.5
        ? [[0, 0, r, c + w], [0, c + w, r + h, n - c - w], [r + h, c, n - r - h, n - c], [r, 0, n - r, c]]
        : [[0, c, r, n - c], [r, c + w, n - r, n - c - w], [r + h, 0, n - r - h, c + w], [0, 0, r + h, c]];
      const rest = split(ring, k - 1, rand);
      return rest && [...rest, [r, c, h, w]];
    },
  };

  /** Verdeel het gebouw in k aaneengesloten kamers, in een willekeurige bouwstijl. */
  function makeRooms(n, k, out, rand) {
    const style = pickOne(["recht", "gang", "midden", "hoekig", "hoekig", "grillig"], rand);
    let room;
    if (style === "grillig") room = grow(n, k, out, rand);
    else {
      const extra = style === "hoekig" ? int(rand, 1, 1 + (k >> 1)) : 0;
      const rects = style === "hoekig" ? split([[0, 0, n, n]], k + extra, rand) : LAYOUTS[style](n, k, rand);
      if (!rects) return null;
      room = Array(n * n).fill(OUT);
      rects.forEach(([r, c, h, w], id) => { for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) room[y * n + x] = id; });
      // Hoekig: twee rechthoeken naast elkaar samenvoegen tot een L, T of Z.
      for (let left = rects.length; left > k; left--) {
        const size = {}, pairs = [];
        room.forEach((a, i) => { size[a] = (size[a] || 0) + 1; neighbours(i, n).forEach((j) => room[j] > a && pairs.push([a, room[j]])); });
        pairs.sort((a, b) => size[a[0]] + size[a[1]] - size[b[0]] - size[b[1]]);
        const [a, b] = pairs[Math.floor(rand() * Math.ceil(pairs.length / 2))];
        room = room.map((x) => (x === b ? a : x));
      }
      room = room.map((x, i) => (out[i] ? OUT : x));
      const ids = [...new Set(room)].filter((x) => x !== OUT);
      if (ids.length !== k) return null;
      room = room.map((x) => (x === OUT ? OUT : ids.indexOf(x)));
    }
    return room && tidy(room, n, k) ? room : null;
  }

  /** Elke kamer minstens 2 vakjes en uit één stuk, en geen kamer die alles opslokt. */
  function tidy(room, n, k) {
    const total = room.filter((x) => x !== OUT).length;
    for (let rm = 0; rm < k; rm++) {
      const cells = [];
      room.forEach((x, i) => x === rm && cells.push(i));
      if (cells.length < 2 || cells.length > total * 0.5) return false;
      const seen = new Set([cells[0]]), todo = [cells[0]];
      while (todo.length) neighbours(todo.pop(), n).forEach((j) => { if (room[j] === rm && !seen.has(j)) { seen.add(j); todo.push(j); } });
      if (seen.size !== cells.length) return false;
    }
    return true;
  }

  /** Klopt deze aanwijzing als de persoon op vakje i staat? (aanwijzingen over één persoon) */
  function holds(cl, i, pz) {
    const n = pz.n, r = (i / n) | 0, c = i % n, rm = pz.rooms[i];
    switch (cl.t) {
      case "room": return rm === cl.a;
      case "notRoom": case "empty": return rm !== cl.a;
      case "either": return rm === cl.a || rm === cl.b;
      case "on": return pz.obj[i] === cl.a;
      case "floor": return !pz.obj[i];
      case "next": return roomNeighbours(pz, i).some((j) => pz.obj[j] === cl.a);
      case "notNext": return !roomNeighbours(pz, i).some((j) => pz.obj[j] === cl.a);
      case "roomHas": return pz.info[rm].things.has(cl.a);
      case "roomNot": return !pz.info[rm].things.has(cl.a);
      case "size": return rm === pz[cl.a];
      case "window": return pz.windows.has(i);
      case "notWindow": return !pz.windows.has(i);
      case "edge": return cl.a === "top" ? r === 0 : cl.a === "bottom" ? r === n - 1 : cl.a === "left" ? c === 0 : c === n - 1;
      case "row": return r === cl.a;
      case "col": return c === cl.a;
      default: return true; // gaat over meer personen: zie pairOk en de telling in countSolutions
    }
  }

  const PAIR = ["with", "notWith", "side", "step", "alone"], isPair = (c) => PAIR.includes(c.t);
  // Over een groep: pas te controleren als iedereen een plek heeft.
  const GROUP = ["count", "some", "withTrait"], isGroup = (c) => GROUP.includes(c.t);

  /** Klopt een groepsaanwijzing als iedereen staat? at[p] = vakje van persoon p. */
  function groupOk(pz, c, at) {
    const last = pz.n - 1;
    let m = 0;
    for (let q = 0; q < last; q++) {
      if (c.t === "count") { if (pz.rooms[at[q]] === c.a) m++; continue; }
      if (!pz.looks[q].traits.includes(c.a)) continue;
      if (c.t === "some" ? (c.rm !== undefined ? pz.rooms[at[q]] === c.rm : pz.obj[at[q]] === c.o) : q !== c.p && pz.rooms[at[q]] === pz.rooms[at[c.p]]) return true;
    }
    return c.t === "count" && m === c.k;
  }

  const stepOk = (dir, a, b, n) => (dir === "up" || dir === "down"
    ? ((b / n) | 0) - ((a / n) | 0) === (dir === "up" ? 1 : -1)
    : (b % n) - (a % n) === (dir === "left" ? 1 : -1));

  /** Aanwijzingen over twee personen: kan p op vakje i staan als q op vakje j staat? */
  function pairOk(pz, pairs, p, i, q, j) {
    const n = pz.n;
    for (const c of pairs) {
      if (c.t === "alone") {
        if ((c.p === p || c.p === q) && pz.rooms[i] === pz.rooms[j]) return false;
        continue;
      }
      let a, b;
      if (c.p === p && c.q === q) { a = i; b = j; } else if (c.p === q && c.q === p) { a = j; b = i; } else continue;
      if (c.t === "with") { if (pz.rooms[a] !== pz.rooms[b]) return false; }
      else if (c.t === "notWith") { if (pz.rooms[a] === pz.rooms[b]) return false; }
      else if (c.t === "step") { if (!stepOk(c.a, a, b, n)) return false; }
      else if (c.a === "left") { if (a % n >= b % n) return false; }
      else if (c.a === "right") { if (a % n <= b % n) return false; }
      else if (c.a === "up") { if (((a / n) | 0) >= ((b / n) | 0)) return false; }
      else if (((a / n) | 0) <= ((b / n) | 0)) return false;
    }
    return true;
  }

  /** Per persoon de vakjes die nog kunnen volgens de aanwijzingen over die persoon alleen. */
  function candidates(pz, clues) {
    const n = pz.n;
    // Per aanwijzing één keer uitrekenen welke vakjes kloppen (snel bij herhaald tellen).
    const cache = pz._masks || (pz._masks = new WeakMap());
    const maskOf = (c) => {
      let m = cache.get(c);
      if (!m) { m = new Uint8Array(n * n); for (let i = 0; i < n * n; i++) m[i] = pz.rooms[i] !== OUT && holds(c, i, pz) ? 1 : 0; cache.set(c, m); }
      return m;
    };
    const cand = [];
    for (let p = 0; p < n; p++) {
      const masks = clues.filter((c) => (c.p === p && !isPair(c) && !isGroup(c)) || c.t === "empty").map(maskOf);
      cand[p] = [];
      for (let i = 0; i < n * n; i++) {
        if (!canStand(pz, i)) continue;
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
    const pairs = clues.filter(isPair), groups = clues.filter(isGroup);
    const usedR = Array(n).fill(false), usedC = Array(n).fill(false), at = Array(n);
    let count = 0;
    (function rec(k) {
      if (k === n) {
        for (const c of groups) if (!groupOk(pz, c, at)) return false;
        return ++count >= cap;
      }
      const p = order[k];
      next: for (const i of cand[p]) {
        const r = (i / n) | 0, c = i % n;
        if (usedR[r] || usedC[c]) continue;
        if (pairs.length) for (let x = 0; x < k; x++) if (!pairOk(pz, pairs, p, i, order[x], at[order[x]])) continue next;
        usedR[r] = usedC[c] = true; at[p] = i;
        if (rec(k + 1)) return true;
        usedR[r] = usedC[c] = false;
      }
      return false;
    })(0);
    return count;
  }

  /** Alle ware aanwijzingen, per soort. */
  function cluePool(pz, cfg, rand) {
    const n = pz.n, victim = n - 1, k = pz.roomIdx.length, pool = {};
    const add = (c) => { if (cfg.types.includes(c.t)) (pool[c.t] = pool[c.t] || []).push(c); };
    const present = [...new Set(pz.obj.filter(Boolean))];
    const row = (i) => (i / n) | 0, col = (i) => i % n;
    for (let p = 0; p < n; p++) {
      const i = pz.sol.cells[p], rm = pz.rooms[i], others = [...Array(k).keys()].filter((x) => x !== rm);
      add({ t: "room", p, a: rm });
      others.forEach((a) => add({ t: "notRoom", p, a }));
      P.shuffle(others.slice(), rand).slice(0, 2).forEach((x) => add(rand() < 0.5 ? { t: "either", p, a: rm, b: x } : { t: "either", p, a: x, b: rm }));
      if (pz.obj[i]) add({ t: "on", p, a: pz.obj[i] }); else add({ t: "floor", p });
      const near = new Set(roomNeighbours(pz, i).map((j) => pz.obj[j]).filter(Boolean));
      present.forEach((a) => {
        add({ t: near.has(a) ? "next" : "notNext", p, a });
        add({ t: pz.info[rm].things.has(a) ? "roomHas" : "roomNot", p, a });
      });
      if (pz.windows.size) add({ t: pz.windows.has(i) ? "window" : "notWindow", p });
      if (rm === pz.big) add({ t: "size", p, a: "big" });
      if (rm === pz.small) add({ t: "size", p, a: "small" });
      if (row(i) === 0) add({ t: "edge", p, a: "top" });
      if (row(i) === n - 1) add({ t: "edge", p, a: "bottom" });
      if (col(i) === 0) add({ t: "edge", p, a: "left" });
      if (col(i) === n - 1) add({ t: "edge", p, a: "right" });
      let shared = false;
      for (let q = 0; q < n; q++) {
        if (q === p) continue;
        const j = pz.sol.cells[q];
        if (pz.rooms[j] === rm) { shared = true; if (p !== victim && q !== victim) add({ t: "with", p, q }); }
        else if (p !== victim && q !== victim) add({ t: "notWith", p, q });
        const dr = row(j) - row(i), dc = col(j) - col(i);
        if (p !== victim && Math.abs(dr) === 1) add({ t: "step", p, q, a: dr > 0 ? "up" : "down" });
        if (p !== victim && Math.abs(dc) === 1) add({ t: "step", p, q, a: dc > 0 ? "left" : "right" });
        // Het "slachtoffer" zelf krijgt geen aanwijzing over links en rechts, dat leest raar.
        if (p !== victim) { add({ t: "side", p, q, a: col(i) < col(j) ? "left" : "right" }); add({ t: "side", p, q, a: row(i) < row(j) ? "up" : "down" }); }
      }
      if (p !== victim && !shared) add({ t: "alone", p });
    }
    // "Iemand met een hoed was in de keuken": alleen als er meer mensen met een hoed zijn.
    for (const a of Object.keys(TRAITS)) {
      const who = [...Array(victim).keys()].filter((q) => pz.looks[q].traits.includes(a));
      if (who.length < 2) continue;
      who.forEach((q) => {
        const i = pz.sol.cells[q];
        if (pz.rooms[i] !== pz.rooms[pz.sol.cells[victim]]) add({ t: "some", p: -1, a, rm: pz.rooms[i] });
        if (pz.obj[i]) add({ t: "some", p: -1, a, o: pz.obj[i] });
      });
      for (let p = 0; p < victim; p++) if (who.some((q) => q !== p && pz.rooms[pz.sol.cells[q]] === pz.rooms[pz.sol.cells[p]])) add({ t: "withTrait", p, a });
    }
    for (let a = 0; a < k; a++) {
      const m = pz.sol.cells.filter((i, q) => q !== victim && pz.rooms[i] === a).length;
      if (pz.rooms[pz.sol.cells[victim]] === a) continue;       // zou de dader te makkelijk verklappen
      if (m) add({ t: "count", p: -1, a, k: m }); else add({ t: "empty", p: -1, a });
    }
    Object.values(pool).forEach((list) => P.shuffle(list, rand));
    return pool;
  }

  function makeClues(pz, cfg, rand, lastResort) {
    const CAP = 400; // boven dit aantal oplossingen kiezen we op een snelle schatting
    const pool = cluePool(pz, cfg, rand);
    const clues = [], used = {};
    let cnt = countSolutions(pz, clues, CAP);
    let guard = 0;
    while (cnt > 1) {
      if (++guard > 80) return null;
      const kinds = Object.keys(pool).filter((ty) => pool[ty].length);
      if (!kinds.length) {
        // Geen gewone aanwijzing helpt meer: liever een andere plattegrond proberen.
        // Alleen als vangnet: geef van een twijfelgeval de rij of kolom.
        if (!lastResort) return null;
        const p = Math.floor(rand() * pz.n), i = pz.sol.cells[p];
        const extra = rand() < 0.5 ? { t: "row", p, a: (i / pz.n) | 0 } : { t: "col", p, a: i % pz.n };
        if (!clues.some((c) => c.t === extra.t && c.p === p)) { clues.push(extra); cnt = countSolutions(pz, clues, CAP); }
        continue;
      }
      // Bekijk van elke soort een paar aanwijzingen. Hoeveel mogelijkheden vallen er weg?
      const coarse = cnt >= CAP, base = coarse ? looseness(pz, clues) : 0;
      let best = null;
      for (const ty of kinds) {
        for (const c of pool[ty].slice(0, 3)) {
          const next = [...clues, c];
          const gain = coarse
            ? (isPair(c) || isGroup(c) ? 0.7 : base - looseness(pz, next))
            : Math.log(cnt / Math.max(1, countSolutions(pz, next, cnt)));
          if (gain < 1e-6) { pool[ty].splice(pool[ty].indexOf(c), 1); continue; } // volgt al uit de rest
          // Sterker dan cap telt niet extra, en een soort die al vaak voorkomt is minder aantrekkelijk.
          const v = (Math.min(gain, cfg.cap) / (1 + (used[ty] || 0) * (ty === "step" ? 2 : 1))) * (ty === "step" ? 0.6 : 1) * (0.6 + rand() * 0.8);
          if (!best || v > best.v) best = { c, ty, v };
        }
      }
      if (!best) continue;
      clues.push(best.c);
      pool[best.ty].splice(pool[best.ty].indexOf(best.c), 1);
      used[best.ty] = (used[best.ty] || 0) + 1;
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
    // Is al bekend in welke kamer iemand was, dan zijn andere aanwijzingen over die kamer overbodig.
    const aboutRoom = ["notRoom", "either", "roomHas", "roomNot", "size"];
    return clues.filter((c) => !(aboutRoom.includes(c.t) && clues.some((x) => x.t === "room" && x.p === c.p)));
  }

  function generate(cfg, rand) {
    const n = cfg.n, k = int(rand, cfg.rooms[0], cfg.rooms[1]);
    // Verhaal kiezen (vast per puzzelnummer), met een paar voorwerpen die bij die plek passen en de namen.
    const story = pickOne(STORIES[cfg.tier], rand);
    const things = P.shuffle(THINGS[story.id].split(" "), rand);
    const blocked = things.filter((o) => !OBJ[o].free).slice(0, cfg.things[0]);
    const free = things.filter((o) => OBJ[o].free).slice(0, cfg.things[1]);
    const names = P.shuffle([...NAMES.nl.keys()], rand).slice(0, n - 1).sort((a, b) => a - b).map((k) => [k, rand() < 0.5 ? 0 : 1]);
    // Hoe de verdachten eruitzien: haar, huidskleur en wat ze dragen.
    const looks = names.map(() => ({ skin: int(rand, 0, 4), hair: int(rand, 0, 5), style: int(rand, 0, 4), traits: [] }));
    Object.keys(TRAITS).forEach((tr) => P.shuffle([...looks.keys()], rand).slice(0, int(rand, 1, Math.max(1, Math.min(3, n - 3)))).forEach((q) => looks[q].traits.push(tr)));
    for (let attempt = 0; attempt < 400; attempt++) {
      const out = makeOutline(n, cfg.shape, rand, THEME[story.id]);
      const rooms = makeRooms(n, k, out, rand);
      if (!rooms) continue;
      const roomIdx = P.shuffle([...story.rooms.keys()], rand).slice(0, k);
      const floor = floors(story, roomIdx);
      const obj = Array(n * n).fill(null);
      for (let i = 0; i < n * n; i++) {
        if (out[i]) continue;
        const x = rand();
        if (x < 0.18) obj[i] = pickOne(blocked, rand);
        else if (x < 0.36) obj[i] = pickOne(free, rand);
        // Geen piano in de vijver of bad in het bos.
        if (obj[i] && OUTSIDE.includes(floor[rooms[i]].kind) && INSIDE_ONLY.includes(obj[i])) obj[i] = null;
      }
      // Ramen in de buitenmuren van kamers die binnen zijn: "vakje,kant" (0 boven, 1 rechts, 2 onder, 3 links).
      const panes = [], windows = new Set();
      for (let i = 0; i < n * n; i++) {
        if (rooms[i] === OUT || !floor[rooms[i]].windows) continue;
        const r = (i / n) | 0, c = i % n;
        [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]].forEach(([y, x], side) => {
          const outside = y < 0 || x < 0 || y >= n || x >= n || rooms[y * n + x] === OUT;
          if (outside && rand() < 0.3) { panes.push([i, side]); windows.add(i); }
        });
      }
      // Oplossing: één persoon per rij en kolom, niet op een geblokkeerd vakje,
      // en precies één verdachte samen met het slachtoffer (laatste persoon) in een kamer.
      let sol = null;
      for (let j = 0; j < 400 && !sol; j++) {
        const cells = P.shuffle([...Array(n).keys()], rand).map((c, r) => r * n + c);
        if (cells.some((i) => out[i] || isBlocked(obj[i]))) continue;
        P.shuffle(cells, rand);
        const vCell = cells[n - 1], vRoom = rooms[vCell];
        if (obj[vCell] && !OBJ[obj[vCell]].at) continue;
        const withVictim = cells.slice(0, n - 1).map((i, p) => (rooms[i] === vRoom ? p : -1)).filter((p) => p >= 0);
        if (withVictim.length !== 1) continue;
        sol = { cells, culprit: withVictim[0] };
      }
      if (!sol) continue;
      const info = roomIdx.map((_, rm) => {
        const cells = [...rooms.keys()].filter((i) => rooms[i] === rm);
        return { size: cells.length, things: new Set(cells.map((i) => obj[i]).filter(Boolean)) };
      });
      // Grootste en kleinste kamer: alleen bruikbaar als er geen twee even groot zijn.
      const only = (f) => { const v = f(...info.map((x) => x.size)), hit = info.filter((x) => x.size === v); return hit.length === 1 ? info.indexOf(hit[0]) : null; };
      const pz = { n, rooms, obj, roomIdx, info, big: only(Math.max), small: only(Math.min), floor, panes, windows, looks, names, story, sol, cfg };
      const clues = makeClues(pz, cfg, rand, attempt > 300);
      if (!clues) continue;
      clues.sort((a, b) => a.p - b.p);
      pz.clues = clues;
      return pz;
    }
    throw new Error("Geen speurpuzzel gevonden");
  }

  /* ---------------- Tekst ---------------- */

  const suspect = (pz, p) => (NAMES[P.lang] || NAMES.nl)[pz.names[p][0]].split(" ")[pz.names[p][1]];
  const personName = (pz, p) => (p === pz.n - 1 ? S(pz).victim : suspect(pz, p));
  const roomIn = (pz, rm) => (P.lang === "en" ? ROOM(pz, rm).en : ROOM(pz, rm).nl);
  const objName = (o) => (P.lang === "en" ? OBJ[o].en : OBJ[o].nl);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  /** Naam midden in een zin: "de taart", maar "Anna". */
  const midName = (pz, p) => (p === pz.n - 1 ? low(personName(pz, p)) : personName(pz, p));

  function clueText(pz, cl) {
    const last = pz.n - 1, victim = cl.p === last, nm = cl.p >= 0 ? personName(pz, cl.p) : "";
    const other = cl.q !== undefined ? midName(pz, cl.q) : "";
    if (P.lang === "en") {
      const a = (k) => (OBJ[k].an ? "an " : "a ") + OBJ[k].en;
      switch (cl.t) {
        case "room": return `${nm} was ${roomIn(pz, cl.a)}.`;
        case "notRoom": return `${nm} was not ${roomIn(pz, cl.a)}.`;
        case "either": return `${nm} was ${roomIn(pz, cl.a)} or ${roomIn(pz, cl.b)}.`;
        case "on": return victim ? `${nm} was ${OBJ[cl.a].atEn}.` : `${nm} ${OBJ[cl.a].onEn}.`;
        case "floor": return `${nm} was on an empty square, not on or in anything.`;
        case "next": return `${nm} was next to ${a(cl.a)}.`;
        case "notNext": return `${nm} was not next to ${a(cl.a)}.`;
        case "roomHas": return `${nm} was in a room with ${a(cl.a)}.`;
        case "roomNot": return `${nm} was in a room without ${a(cl.a)}.`;
        case "size": return `${nm} was in the ${cl.a === "big" ? "largest" : "smallest"} room.`;
        case "with": return `${nm} was in the same room as ${other}.`;
        case "side": return `${nm} was further ${{ left: "left", right: "right", up: "up", down: "down" }[cl.a]} on the map than ${other}.`;
        case "edge": return `${nm} was ${{ top: "in the top row", bottom: "in the bottom row", left: "in the left column", right: "in the right column" }[cl.a]}.`;
        case "alone": return `${nm} was alone in a room.`;
        case "window": return `${nm} was by a window.`;
        case "notWindow": return `${nm} was not by a window.`;
        case "notWith": return `${nm} was not in the same room as ${other}.`;
        case "step": return `${nm} was exactly ${{ up: "one row above", down: "one row below", left: "one column to the left of", right: "one column to the right of" }[cl.a]} ${other}.`;
        case "some": return `Someone wearing ${TRAITS[cl.a].en} ${cl.rm !== undefined ? "was " + roomIn(pz, cl.rm) : OBJ[cl.o].onEn}.`;
        case "withTrait": return `${nm} was in a room with someone else wearing ${TRAITS[cl.a].en}.`;
        case "row": return `${nm} was in row ${cl.a + 1} (counting from the top).`;
        case "col": return `${nm} was in column ${cl.a + 1} (counting from the left).`;
        case "empty": return `There was nobody ${roomIn(pz, cl.a)}, and ${midName(pz, last)} wasn't there either.`;
        case "count": return cl.k === 1 ? `There was exactly one suspect ${roomIn(pz, cl.a)}.` : `There were exactly ${cl.k} suspects ${roomIn(pz, cl.a)}.`;
      }
      return "";
    }
    const verb = victim ? S(pz).verb || "was" : "was", stood = victim ? verb : "stond", een = (k) => "een " + OBJ[k].nl;
    switch (cl.t) {
      case "room": return `${nm} ${verb} ${roomIn(pz, cl.a)}.`;
      case "notRoom": return `${nm} ${verb} niet ${roomIn(pz, cl.a)}.`;
      case "either": return `${nm} ${verb} ${roomIn(pz, cl.a)} of ${roomIn(pz, cl.b)}.`;
      case "on": return victim ? `${nm} ${verb} ${OBJ[cl.a].at}.` : `${nm} ${OBJ[cl.a].on}.`;
      case "floor": return `${nm} ${stood} op een leeg vakje, dus nergens op of in.`;
      case "next": return `${nm} ${stood} naast ${een(cl.a)}.`;
      case "notNext": return `${nm} ${stood} niet naast ${een(cl.a)}.`;
      case "roomHas": return `${nm} ${verb} in een kamer met ${een(cl.a)}.`;
      case "roomNot": return `${nm} ${verb} in een kamer zonder ${OBJ[cl.a].nl}.`;
      case "size": return `${nm} ${verb} in de ${cl.a === "big" ? "grootste" : "kleinste"} kamer.`;
      case "with": return `${nm} was in dezelfde kamer als ${other}.`;
      case "side": return `${nm} ${stood} ${{ left: "verder naar links", right: "verder naar rechts", up: "hoger op de kaart", down: "lager op de kaart" }[cl.a]} dan ${other}.`;
      case "edge": return `${nm} ${verb} ${{ top: "in de bovenste rij", bottom: "in de onderste rij", left: "in de linkerkolom", right: "in de rechterkolom" }[cl.a]}.`;
      case "alone": return `${nm} was helemaal alleen in een kamer.`;
      case "window": return `${nm} ${stood} bij een raam.`;
      case "notWindow": return `${nm} ${stood} niet bij een raam.`;
      case "notWith": return `${nm} was niet in dezelfde kamer als ${other}.`;
      case "step": return `${nm} ${stood} precies ${{ up: "één rij hoger", down: "één rij lager", left: "één kolom verder naar links", right: "één kolom verder naar rechts" }[cl.a]} dan ${other}.`;
      case "some": return `Iemand met ${TRAITS[cl.a].nl} ${cl.rm !== undefined ? "was " + roomIn(pz, cl.rm) : OBJ[cl.o].on}.`;
      case "withTrait": return `${nm} was in een kamer met iemand anders die ${TRAITS[cl.a].nl} droeg.`;
      case "row": return `${nm} ${verb} in rij ${cl.a + 1} (van boven geteld).`;
      case "col": return `${nm} ${verb} in kolom ${cl.a + 1} (van links geteld).`;
      case "empty": return `${cap(roomIn(pz, cl.a))} was niemand, en ${midName(pz, last)} was daar ook niet.`;
      case "count": return cl.k === 1 ? `${cap(roomIn(pz, cl.a))} was precies één verdachte.` : `${cap(roomIn(pz, cl.a))} waren precies ${cl.k} verdachten.`;
    }
    return "";
  }

  /* ---------------- Bord (scherm én print) ---------------- */

  function objIcon(o) {
    const sp = el("span", "sp-obj" + (isBlocked(o) ? " blocked" : ""));
    if (OBJ[o].svg) sp.innerHTML = OBJ[o].svg; else sp.textContent = OBJ[o].emoji;
    sp.title = objName(o);
    return sp;
  }

  const SKIN = ["#f6d3b8", "#eab98f", "#cf9465", "#a06a42", "#6f452b"];
  const HAIR = ["#2b211c", "#5a3a22", "#a8652c", "#e0b45a", "#b9462f", "#8c8f96"];
  const HAIRCUT = [
    "M7 11.5C6.6 6.6 9 4.6 12 4.6s5.4 2 5 6.9C16 9.4 14.5 8.6 12 8.6S8 9.4 7 11.5z",                              // kort
    "M6.6 17C5.4 9 7.4 4.4 12 4.4S18.6 9 17.4 17h-2.2c1.2-4 .9-7.6-3.2-8.2C7.900 9.400 7.600 13 8.800 17z",              // lang
    "M7 11.5C6.6 7 9 5.200 12 5.200s5.400 1.800 5 6.300C16 9.600 14.500 9 12 9S8 9.600 7 11.500zM12 5.600a2.300 2.300 0 1 0-.01-4.600 2.300 2.300 0 0 0 .01 4.600z", // knot
    "M6.500 11.500a2.300 2.300 0 0 1 .4-3.900 2.600 2.600 0 0 1 3-3 2.700 2.700 0 0 1 4.200 0 2.600 2.600 0 0 1 3 3 2.300 2.300 0 0 1 .4 3.900C16.500 9.700 14.500 8.900 12 8.900s-4.500.8-5.500 2.600z", // krullen
    "M7 11.500C6.500 7 8.800 4.400 12.800 4.400c3 0 4.800 2.400 4.200 7.100-.5-1.700-1.400-2.500-2.600-2.700-2.600.9-5.400.6-7.400 2.700z",   // scheiding
  ];
  const TRAIT_SVG = {
    sjaal: '<path d="M7.600 16.600c2.600 1.500 6.200 1.500 8.800 0l.6 2.300c-3 1.500-7 1.500-10 0z" fill="#d8433b"/><path d="M13.600 18.400l2.900-.5.5 4.600-2.700.3z" fill="#b93029"/>',
    bril: '<g fill="#ffffff66" stroke="#23262d" stroke-width=".85"><circle cx="9.700" cy="12.200" r="1.850"/><circle cx="14.300" cy="12.200" r="1.850"/><path d="M11.550 12h.9"/></g>',
    hoed: '<path d="M4.600 8.400c4.600 1.500 10.200 1.500 14.800 0l.3 1.300c-4.900 1.700-10.500 1.700-15.400 0z" fill="#3a2d26"/><path d="M7.600 8.600C7.700 4.500 8.500 2.300 12 2.300s4.300 2.200 4.400 6.300c-2.900.7-5.900.7-8.800 0z" fill="#4d3c32"/><path d="M7.600 8.700l.1-1.700c2.900.7 5.700.7 8.600 0l.1 1.700c-2.900.7-5.900.7-8.800 0z" fill="#d9a441"/>',
  };

  /** Getekend portretje van een verdachte. */
  function portrait(look, hue) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.800 24c.3-4.600 3.600-6.800 8.200-6.800s7.900 2.200 8.200 6.800z" fill="hsl(${hue},55%,38%)"/>
      <path d="M10.200 14.500h3.600v3.300c-1 1-2.600 1-3.600 0z" fill="${SKIN[look.skin]}" filter="brightness(.9)"/><ellipse cx="12" cy="11.600" rx="4.700" ry="5.200" fill="${SKIN[look.skin]}"/>
      <circle cx="10" cy="12.200" r=".62" fill="#23262d"/><circle cx="14" cy="12.200" r=".62" fill="#23262d"/><path d="M10.400 14.500c1 .9 2.200.9 3.200 0" fill="none" stroke="#7a3b2c" stroke-width=".65" stroke-linecap="round"/>
      <path d="${HAIRCUT[look.style]}" fill="${HAIR[look.hair]}"/>${look.traits.map((x) => TRAIT_SVG[x]).join("")}</svg>`;
  }

  const victimIcon = (pz) => (pz.cfg.tier === "adult" ? "💀" : pz.story.icon);

  /** Rondje van een persoon. small = alleen de beginletter (voor notities). */
  function token(pz, p, small) {
    if (p === pz.n - 1) return el("span", "sp-token victim", victimIcon(pz));
    const letter = suspect(pz, p)[0], hue = Math.round((p * 360) / (pz.n - 1) + 15), tk = el("span", "sp-token");
    tk.style.setProperty("--h", hue);
    if (small) { tk.textContent = letter; return tk; }
    tk.classList.add("face");
    tk.innerHTML = portrait(pz.looks[p], hue);
    tk.append(el("b", null, letter));
    return tk;
  }

  // Vloerpatronen; maten in vakjes.
  const PATTERNS = {
    plank: [1, 0.5, '<path d="M0 .01H1M0 .26H1M.3 0V.25M.8 .25V.5"/>'],
    herring: [0.4, 0.4, '<path d="M0 .2L.2 0L.4 .2M0 .4L.2 .2L.4 .4"/>'],
    tile: [0.25, 0.25, '<path d="M0 0H.25M0 0V.25"/>'],
    checker: [0.5, 0.5, '<path d="M0 0h.25v.25H0zM.25 .25h.25v.25h-.25z" class="f"/>'],
    dots: [0.25, 0.25, '<circle cx=".06" cy=".06" r=".018" class="d"/><circle cx=".185" cy=".185" r=".018" class="d"/>'],
    stripe: [0.25, 1, '<path d="M0 0h.12v1H0z" class="f"/>'],
    grass: [0.5, 0.5, '<path d="M.08 .16l.02-.08.02.08.04-.06M.33 .4l.02-.08.02.08.04-.06M.36 .13l.02-.05.02.05"/>'],
    water: [0.5, 0.3, '<path d="M0 .08q.0625-.05 .125 0t.125 0 .125 0 .125 0M-.12 .23q.0625-.05 .125 0t.125 0 .125 0 .125 0 .125 0"/>'],
    sand: [0.5, 0.5, '<circle cx=".07" cy=".1" r=".012" class="d"/><circle cx=".3" cy=".05" r=".01" class="d"/><circle cx=".42" cy=".27" r=".013" class="d"/><circle cx=".16" cy=".33" r=".01" class="d"/><circle cx=".3" cy=".44" r=".012" class="d"/>'],
    snow: [0.5, 0.5, '<path d="M.12 .07v.1M.077 .095l.086.05M.163 .095l-.086.05M.37 .32v.08M.335 .34l.07.04M.405 .34l-.07.04"/>'],
    stone: [0.7, 0.5, '<path d="M0 .01H.7M0 .26H.7M.2 0V.25M.55 0V.25M.05 .25V.5M.38 .25V.5"/>'],
  };
  let boardNo = 0;

  /** Vloeren (onder de vakjes) en muren met ramen (erboven), als twee tekeningen. */
  function drawFloorplan(pz) {
    const n = pz.n, id = "sp" + ++boardNo, svg = (cls, inner) => `<svg class="${cls}" viewBox="-.04 -.04 ${n + 0.08} ${n + 0.08}" aria-hidden="true">${inner}</svg>`;
    const at = (r, c) => (r < 0 || c < 0 || r >= n || c >= n ? OUT : pz.rooms[r * n + c]);
    const kinds = [...new Set(pz.floor.map((f) => f.kind))];
    const defs = kinds.map((k) => `<pattern id="${id}${k}" patternUnits="userSpaceOnUse" width="${PATTERNS[k][0]}" height="${PATTERNS[k][1]}">${PATTERNS[k][2]}</pattern>`).join("");
    let floor = "", lines = "", walls = "";
    pz.floor.forEach((f, rm) => {
      let d = "";
      for (let i = 0; i < n * n; i++) if (pz.rooms[i] === rm) d += `M${i % n} ${(i / n) | 0}h1v1h-1z`;
      floor += `<path d="${d}" class="sp-floor" shape-rendering="crispEdges" style="--h:${f.h};--s:${f.s}%"/><path d="${d}" fill="url(#${id}${f.kind})"/>`;
    });
    for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) {
      const here = at(r, c), up = at(r - 1, c), left = at(r, c - 1);
      if (c < n && (here !== OUT || up !== OUT)) { const d = `M${c} ${r}h1`; if (here !== up) walls += d; else lines += d; }
      if (r < n && (here !== OUT || left !== OUT)) { const d = `M${c} ${r}v1`; if (here !== left) walls += d; else lines += d; }
    }
    const panes = pz.panes.map(([i, side]) => {
      const r = (i / n) | 0, c = i % n;
      return side === 0 ? `M${c + 0.22} ${r}h.56` : side === 2 ? `M${c + 0.22} ${r + 1}h.56` : side === 1 ? `M${c + 1} ${r + 0.22}v.56` : `M${c} ${r + 0.22}v.56`;
    }).join("");
    return [
      svg("sp-under", `<defs>${defs}</defs>${floor}<path d="${lines}" class="sp-lines"/>`),
      svg("sp-over", `<path d="${walls}" class="sp-walls"/>${panes ? `<path d="${panes}" class="sp-pane"/><path d="${panes}" class="sp-glass"/>` : ""}`),
    ];
  }

  const roomLabel = (pz, rm) => (P.lang === "en" ? ROOM(pz, rm).enL : ROOM(pz, rm).nlL);

  function buildBoard(pz, cls) {
    const n = pz.n, at = (r, c) => (r < 0 || c < 0 || r >= n || c >= n ? OUT : pz.rooms[r * n + c]);
    const g = el("div", "sp-grid " + (cls || ""));
    g.style.setProperty("--n", n);
    // Naam van de kamer: liefst gewoon horizontaal; past dat niet in een smalle kamer, dan rechtop.
    const label = {};
    for (let i = 0; i < n * n; i++) {
      const rm = pz.rooms[i];
      if (rm === OUT) continue;
      const r = (i / n) | 0, c = i % n;
      let run = 1, tall = 1;
      while (at(r, c + run) === rm) run++;
      while (at(r + tall, c) === rm) tall++;
      const need = roomLabel(pz, rm).length * 0.11;        // breedte van de naam, in vakjes
      const fits = run >= need;
      const best = fits || run >= tall ? { i, run, up: false } : { i, run: tall, up: true };
      best.v = (fits ? 100 : 0) + best.run;
      if (!label[rm] || best.v > label[rm].v) label[rm] = best;
    }
    const cells = [], [under, over] = drawFloorplan(pz);
    g.insertAdjacentHTML("beforeend", under);
    for (let i = 0; i < n * n; i++) {
      const rm = pz.rooms[i];
      const d = el("div", "sp-cell");
      if (rm === OUT) d.classList.add("out");
      if (rm !== OUT && label[rm].i === i) {
        const name = roomLabel(pz, rm), sp = el("span", "sp-room" + (label[rm].up ? " up" : ""), name);
        sp.style.setProperty("--fit", Math.min(0.14, (label[rm].run * 0.92) / (name.length * 0.58)).toFixed(3));
        d.append(sp);
      }
      if (pz.obj[i]) d.append(objIcon(pz.obj[i]));
      d.append(el("span", "sp-slot"));
      g.append(d);
      cells.push(d);
    }
    g.insertAdjacentHTML("beforeend", over);
    return { g, cells };
  }

  const present = (pz) => [...new Set(pz.obj.filter(Boolean))].sort((a, b) => !!OBJ[a].free - !!OBJ[b].free);

  /** Wat betekenen de plaatjes? */
  function legend(pz) {
    const d = el("div", "sp-legend");
    present(pz).forEach((o) => { const x = el("span"); x.append(objIcon(o), " " + objName(o)); d.append(x); });
    if (pz.panes.length) { const x = el("span"); x.append(el("i", "sp-winicon"), " " + (P.lang === "en" ? "window" : "raam")); d.append(x); }
    return d;
  }

  /** Aanwijzingen die niet over één persoon gaan. */
  function generalClues(pz) {
    const list = pz.clues.filter((c) => c.p < 0);
    if (!list.length) return null;
    const box = el("div", "sp-general"), ul = el("ul");
    list.forEach((c) => ul.append(el("li", null, clueText(pz, c))));
    box.append(el("strong", null, P.lang === "en" ? "🔎 Also known" : "🔎 Ook bekend"), ul);
    return box;
  }

  function suspectList(pz, onPick) {
    const ul = el("ul", "sp-list");
    const items = [];
    for (let p = 0; p < pz.n; p++) {
      const li = el("li");
      const head = el("div", "sp-head");
      head.append(token(pz, p), el("strong", null, personName(pz, p)));
      // Alleen erbij zetten wat iemand draagt als er een aanwijzing over gaat.
      const worn = p < pz.n - 1 ? pz.looks[p].traits.filter((x) => pz.clues.some((c) => (c.t === "some" || c.t === "withTrait") && c.a === x)) : [];
      if (worn.length) head.append(el("span", "sp-worn", worn.map((x) => TRAITS[x][P.lang] || TRAITS[x].nl).join(" · ")));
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
    const en = P.lang === "en", or = en ? " or " : " of ";
    const list = (os) => { const w = os.map(objName); return w.length > 1 ? w.slice(0, -1).join(", ") + or + w[w.length - 1] : w[0]; };
    const no = present(pz).filter(isBlocked), yes = present(pz).filter((o) => !isBlocked(o));
    const out = [t("spRule1")];
    if (no.length) out.push(en ? `Nobody can be on a square with a ${list(no)}.` : `Op een vakje met een ${list(no)} kan niemand staan.`);
    if (yes.length) out[out.length - 1] += en ? ` A ${list(yes)} is fine.` : ` Een ${list(yes)} mag wel.`;
    if (pz.clues.some((c) => c.t === "next" || c.t === "notNext")) out.push(t("spRuleNext"));
    if (pz.clues.some((c) => c.t === "window" || c.t === "notWindow")) out.push(t("spRuleWindow"));
    if (pz.clues.some((c) => c.t === "size")) out.push(t("spRuleSize"));
    if (pz.rooms.includes(OUT)) out.push(t("spRuleOut"));
    return [...out, rule];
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
    const words = el("div");
    words.append(el("span", "sp-case", (P.lang === "en" ? "Case " : "Zaak ") + pz.seed), el("h2", null, S(pz).title), el("p", null, S(pz).intro));
    story.append(el("span", "sp-storyicon", pz.story.icon), words);
    story.style.setProperty("--h", [...pz.story.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7));
    const { g, cells } = buildBoard(pz);
    const tools = el("div", "tools-slot");
    const noteBtn = el("button", "btn sm sp-notebtn", "✏️ " + t("notes"));
    noteBtn.title = HX().notesHelp;
    noteBtn.onclick = () => { noteMode = !noteMode; render(); };
    const noteRow = el("div", "sp-noterow");
    const undoBtn = el("button", "btn sm", "↩︎ " + t("undo"));
    undoBtn.onclick = undo;
    noteRow.append(undoBtn, noteBtn, el("span", "sp-notehelp", HX().notesHelp));
    const hint = P.hintBox();
    board.append(story, g, legend(pz), noteRow, hint.el, tools);

    const side = el("div", "sp-side");
    side.append(el("h3", null, t("spSuspects")));
    const { ul, items } = suspectList(pz, (p) => { sel = sel === p ? null : p; render(); });
    const general = generalClues(pz);
    if (general) side.append(general);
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

    // Ongedaan maken: vóór elke zet bewaren we hoe het bord erbij stond.
    const past = [];
    const snap = () => ({ place: place.slice(), marks: [...marks], notes: pnotes.map((x) => [...x]), wrong: [...wrong], sel });
    const same = (a, b) => JSON.stringify([a.place, a.marks, a.notes]) === JSON.stringify([b.place, b.marks, b.notes]);
    /** Voer een zet uit en onthoud de stand ervoor (alleen als er echt iets veranderde). */
    function step(fn) {
      const before = snap();
      fn();
      if (!same(before, snap())) past.push(before);
      render();
    }
    function undo() {
      if (solved || !past.length) return;
      const old = past.pop(), now = snap();
      // Een al aangewezen fout blijft rood zolang die persoon op dezelfde plek staat.
      const red = [...Array(n).keys()].filter((p) => old.wrong.includes(p) || (now.wrong.includes(p) && old.place[p] === now.place[p]));
      old.place.forEach((c, p) => (place[p] = c));
      marks.clear(); old.marks.forEach((i) => marks.add(i));
      pnotes.forEach((x, i) => { x.clear(); old.notes[i].forEach((q) => x.add(q)); });
      wrong.clear(); red.forEach((p) => wrong.add(p));
      sel = old.sel;
      pending = null; hintCells.clear(); hint.clear();
      render();
    }
    // Cmd+Z of Ctrl+Z op een toetsenbord doet hetzelfde.
    document.addEventListener("keydown", function key(e) {
      if (!wrap.isConnected) return document.removeEventListener("keydown", key);
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "z" || /^(INPUT|TEXTAREA)$/.test(e.target.tagName || "")) return;
      e.preventDefault();
      undo();
    });

    cells.forEach((d, i) => d.addEventListener("click", () => step(() => {
      if (solved || pz.rooms[i] === OUT) return;
      hintCells.clear();
      const occupant = place.indexOf(i);
      if (noteMode) {
        // Notitie: klein rondje van de gekozen persoon, of zonder persoon een ✗.
        if (occupant >= 0) return;
        if (isBlocked(pz.obj[i])) { flash(d); return; }
        start();
        if (sel !== null) { pnotes[i].has(sel) ? pnotes[i].delete(sel) : pnotes[i].add(sel); marks.delete(i); }
        else marks.has(i) ? marks.delete(i) : marks.add(i);
        return;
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
    })));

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
          [...pnotes[i]].sort((a, b) => a - b).forEach((q) => { const tk = token(pz, q, true); tk.classList.add("mini"); box.append(tk); });
          slot.append(box);
        }
        d.classList.toggle("target", sel !== null && canStand(pz, i));
        d.classList.toggle("hint", hintCells.has(i));
      });
      // Opgelost: de kamer van de misdaad licht op.
      if (solved) cells.forEach((d, i) => d.classList.toggle("scene", pz.rooms[i] === pz.rooms[pz.sol.cells[victim]]));
      undoBtn.disabled = solved || !past.length;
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
        accuse.append(el("p", "sp-verdict", t("spVerdict", { name: suspect(pz, pz.sol.culprit), who: S(pz).culprit })));
        return;
      }
      if (place.some((c) => c < 0)) return;
      accuse.append(el("h3", null, t("spWho", { who: S(pz).culprit })));
      const row = el("div", "sp-accuse-row");
      for (let p = 0; p < victim; p++) {
        const b = el("button", "btn sm");
        b.append(token(pz, p), " " + suspect(pz, p));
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
      const pairs = pz.clues.filter(isPair);
      open.forEach((p) => (opt[p] = cand[p].filter((i) => free(i) && place.every((j, q) => j < 0 || pairOk(pz, pairs, p, i, q, j)))));
      // Twee mensen die iets met elkaar te maken hebben: er moet voor allebei nog een plek zijn.
      const linked = (p, q) => pairs.some((c) => (c.p === p && c.q === q) || (c.p === q && c.q === p));
      const start = { ...opt };
      open.forEach((p) => open.forEach((q) => {
        if (p !== q && linked(p, q)) opt[p] = opt[p].filter((i) => start[q].some((j) => (i / n | 0) !== (j / n | 0) && i % n !== j % n && pairOk(pz, pairs, p, i, q, j)));
      }));
      const why = (p) => pz.clues.filter((c) => c.p === p || c.q === p || c.t === "empty" || (c.t === "some" && pz.looks[p] && pz.looks[p].traits.includes(c.a))).map((c) => "“" + clueText(pz, c) + "”").join(" ");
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
            pending = null; hintCells.clear(); hint.clear();
            opts.onHint && opts.onHint(1);
            return step(() => {
              const other = place.indexOf(i);
              if (other >= 0 && other !== p) place[other] = -1;
              place[p] = i;
              wrong.delete(p);
              clearNotes(p, i);
              sel = place.findIndex((c) => c < 0);
              if (sel < 0) sel = null;
            });
          }
          const tip = explain();
          if (!tip) return t("spWho", { who: S(pz).culprit });
          hintCells.clear();
          tip.cells.forEach((c) => hintCells.add(c));
          pending = tip.place || null;
          if (tip.wrong !== undefined) wrong.add(tip.wrong);
          if (tip.sel !== undefined) sel = tip.sel;
          hint.show(tip.msg);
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
          hintCells.clear(); pending = null; hint.clear();
          step(() => { place.fill(-1); marks.clear(); wrong.clear(); pnotes.forEach((x) => x.clear()); sel = 0; });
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
    const left = el("div");
    left.append(buildBoard(pz, "print").g, legend(pz));
    wrap.append(left);
    const side = el("div"), general = generalClues(pz);
    if (general) side.append(general);
    side.append(suspectList(pz).ul);
    wrap.append(side);
    page.append(wrap);
    page.append(el("p", "prule", rules(pz).join(" ")));
    page.append(el("p", "sp-answer", cap(S(pz).culprit) + ": ____________________"));
    root.append(page);

    if (opts.solution) {
      const p2 = el("div", "print-page");
      p2.append(P.printHeader(t("solution"), opts.subtitle));
      const { g, cells } = buildBoard(pz, "print small");
      pz.sol.cells.forEach((c, p) => cells[c].querySelector(".sp-slot").append(token(pz, p)));
      p2.append(g, el("p", "sp-answer", t("spVerdict", { name: suspect(pz, pz.sol.culprit), who: S(pz).culprit })));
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
    summary: (pz) => `${pz.n}×${pz.n} · ${pz.roomIdx.length} ${P.lang === "en" ? "rooms" : "kamers"}`,
    mount,
    renderPrint,
  });

  // Voor tests
  P.speur = { countSolutions, generate, clueText, CFG, STORIES, THINGS, OBJ, buildBoard };
})();
