/*
 * Extra Nederlandse woorden (aanvulling op woorden-nl.js).
 * Zelfde formaat: woord|omschrijving. Dubbele woorden worden automatisch overgeslagen.
 */
(function () {
const NL = window.Puzzel.wordbank.nl;
const add = (level, text) => { NL[level] = (NL[level] || "") + "\n" + text; };

/* ───────── 1 · Starter: extra plaatjes ───────── */
add(1, `
bij|🐝
vogel|🐦
slang|🐍
otter|🦦
bever|🦫
kever|🪲
worm|🪱
duif|🕊️
stier|🐂
bizon|🦬
giraf|🦒
schelp|🐚
mug|🦟
vlieg|🪰
kreeft|🦞
banaan|🍌
perzik|🍑
meloen|🍉
bes|🫐
kokos|🥥
pinda|🥜
olijf|🫒
ijsje|🍦
lolly|🍭
soep|🍲
rijst|🍚
sushi|🍣
taco|🌮
wafel|🧇
spek|🥓
vlees|🥩
burger|🍔
salade|🥗
pan|🍳
fles|🍾
beker|🥤
kopje|☕
peper|🌶️
sla|🥬
hamer|🔨
zaag|🪚
bijl|🪓
bout|🔩
strik|🎀
mand|🧺
emmer|🪣
bezem|🧹
spons|🧽
douche|🚿
raam|🪟
bank|🛋️
camera|🎥
mobiel|📱
laptop|💻
kompas|🧭
kaart|🗺️
wereld|🌍
wind|💨
onweer|⛈️
komeet|☄️
munt|🪙
geld|💶
prijs|🏆
jojo|🪀
ski|🎿
slee|🛷
helm|🪖
zwaard|🗡️
schild|🛡️
pijl|🏹
anker|⚓
kerk|⛪
toren|🗼
brug|🌉
school|🏫
hoed|🎩
das|👔
bikini|👙
want|🧤
brein|🧠
bot|🦴
tong|👅
vinger|👆
nagel|💅
klaver|🍀
strand|🏖️
tennis|🎾
judo|🥋
boksen|🥊
sax|🎷
noot|🎵
film|🎬
dans|💃
koning|🤴
fee|🧚
heks|🧙
ninja|🥷
zombie|🧟
alien|👽
oma|👵
opa|👴
`);

/* ───────── 2 · Beginner (7–9 jaar) ───────── */
add(2, `
olifant|Groot grijs dier met een slurf.
giraf|Dier met een heel lange nek.
nijlpaard|Dik dier dat graag in het water ligt.
ezel|Grijs dier met lange oren dat 'ia' zegt.
haas|Lijkt op een konijn, maar is groter en sneller.
ree|Klein hert in het bos.
otter|Dier dat in de rivier zwemt en vis eet.
bever|Dier dat met zijn tanden bomen omknaagt.
das|Zwart-wit gestreept dier dat in een hol woont.
eekhoorn|Rood diertje dat nootjes verstopt.
stier|Een mannetjeskoe.
gans|Grote witte vogel die sist.
kalkoen|Grote vogel die je met kerst eet.
duif|Grijze vogel in de stad.
mus|Klein bruin vogeltje.
merel|Zwarte vogel met een oranje snavel.
kraai|Grote zwarte vogel die 'kra' roept.
specht|Vogel die op bomen klopt.
reiger|Grijze vogel met lange poten bij het water.
ooievaar|Witte vogel die op een paal nestelt.
pinguin|Zwart-witte vogel die niet kan vliegen.
ijsbeer|Witte beer op het ijs.
zeehond|Dier met snorharen dat op het strand ligt.
dolfijn|Slim dier in de zee dat graag springt.
octopus|Zeedier met acht armen.
kwal|Doorzichtig zeedier dat kan prikken.
kreeft|Rood zeedier met grote scharen.
garnaal|Klein roze zeediertje.
mossel|Zwarte schelp die je kunt eten.
haring|Vis die je met uitjes eet.
zalm|Vis met roze vlees.
goudvis|Oranje visje in een kom.
hamster|Klein huisdier dat in een rad rent.
cavia|Klein huisdier zonder staart.
parkiet|Klein groen vogeltje in een kooi.
papegaai|Kleurige vogel die kan praten.
vlinder|Insect met mooie gekleurde vleugels.
rups|Daaruit komt later een vlinder.
wesp|Geel-zwart insect dat steekt.
hommel|Dikke zoemende bij.
kever|Insect met een hard schild.
libel|Insect met lange vleugels boven het water.
pad|Bruine kikker met bultjes.
hagedis|Klein dier met schubben dat in de zon ligt.
krokodil|Groot dier met een bek vol tanden.
schildpad|Traag dier met een schild op zijn rug.
dino|Reuzendier van heel lang geleden.
big|Een jong varken.
poes|Ander woord voor kat.
kater|Een mannetjeskat.
haan|Hij kraait 's ochtends.
nest|Daar legt een vogel eieren in.
veer|Een vogel heeft er heel veel.
snavel|De bek van een vogel.
staart|Een hond kwispelt ermee.
poot|Een hond heeft er vier.
vacht|Het haar van een dier.
hok|Huisje voor een konijn.
stal|Huis voor koeien en paarden.
kooi|Huisje met tralies voor een vogel.
wei|Grasland waar koeien staan.
ei|Dat legt een kip.
yoghurt|Wit en dik, je eet het met een lepel.
vla|Zoet toetje uit een pak.
pudding|Toetje dat trilt.
chips|Knapperige plakjes uit een zak.
popcorn|Dat eet je in de bioscoop.
wafel|Koek met vakjes.
stroop|Zoet en kleverig, lekker op een pannenkoek.
saus|Ketchup is er een voorbeeld van.
ketchup|Rode saus bij de friet.
mayo|Witte saus bij de friet.
worst|Lang stuk vlees dat je in plakjes snijdt.
ham|Roze plakje vlees op je brood.
vlees|Biefstuk en gehakt zijn het.
gehakt|Vlees waar je balletjes van draait.
patat|Ander woord voor friet.
erwt|Klein groen balletje uit een peul.
boon|Groente die in een peul groeit.
prei|Lange groene groente.
ui|Bolgroente die je ogen laat tranen.
paprika|Rode, gele of groene groente.
mais|Gele korrels aan een kolf.
citroen|Zure gele vrucht.
meloen|Grote ronde vrucht met veel sap.
perzik|Zachte vrucht met een harige schil.
pruim|Paarse vrucht met een pit.
aardbei|Rood vruchtje met pitjes erop.
framboos|Zacht rood vruchtje.
bes|Klein rond vruchtje aan een struik.
kiwi|Groene vrucht met een bruine harige schil.
noot|Die kraak je om hem te kunnen eten.
pinda|Nootje dat in de grond groeit.
cake|Zachte koek uit de oven.
gebak|Taartjes van de bakker.
koek|Speculaas is er een voorbeeld van.
beschuit|Rond en knapperig, met muisjes.
muisjes|Die strooi je op beschuit als er een baby is.
chocola|Zoete bruine lekkernij.
lolly|Snoepje op een stokje.
kauwgom|Daar kun je bellen mee blazen.
limonade|Zoet drinken, aangelengd met water.
sap|Drinken van uitgeperst fruit.
thee|Warm drinken uit een zakje.
water|Het komt uit de kraan.
cola|Bruine prik.
ontbijt|Eten in de ochtend.
lunch|Eten tussen de middag.
toetje|Iets lekkers na het eten.
boterham|Snee brood met beleg.
broodje|Klein brood.
tosti|Warme boterham met kaas en ham.
salade|Schaal met sla en groente.
olie|Daar bak je in.
peper|Scherp poeder voor je eten.
mes|Daarmee snijd je.
pan|Daar kook je in.
oven|Daar bak je een taart in.
kraan|Daar komt water uit.
glas|Daar drink je uit.
fles|Daar zit limonade in.
kom|Diep bord voor yoghurt.
mok|Grote beker.
rietje|Daar zuig je drinken door.
servet|Daarmee veeg je je mond af.
gang|Smalle ruimte naar de kamers.
kelder|Ruimte onder het huis.
schuur|Daar staat je fiets.
garage|Daar staat de auto.
balkon|Buiten aan een flat.
muur|Wand van een huis.
vloer|Daar loop je op.
plafond|Bovenkant van de kamer.
bank|Daar zit je op voor de tv.
tv|Daar kijk je tekenfilms op.
kachel|Die maakt de kamer warm.
gordijn|Die doe je dicht als het donker wordt.
tapijt|Groot kleed op de vloer.
kleed|Lap stof op de vloer of tafel.
spiegel|Daarin zie je jezelf.
wekker|Die maakt je 's ochtends wakker.
sleutel|Daarmee open je de deur.
slot|Daar steek je de sleutel in.
bel|Daarop druk je bij de voordeur.
emmer|Daar doe je water in.
bezem|Daarmee veeg je de vloer.
dweil|Doek om de vloer nat schoon te maken.
handdoek|Daarmee droog je je af.
borstel|Daarmee maak je je haar mooi glad.
plant|Groen in een pot.
pot|Daar staat een plant in.
vaas|Daar zet je bloemen in.
foto|Plaatje gemaakt met een camera.
matras|Het zachte deel van je bed.
laken|Doek over je matras.
knuffel|Zacht speelgoeddier om mee te slapen.
lade|Schuifje in een kast.
plank|Lange platte strook hout.
hamer|Daarmee sla je een spijker in.
spijker|Die sla je met een hamer in de muur.
zaag|Gereedschap met tanden om hout door te snijden.
touw|Daarmee bind je iets vast.
doos|Kartonnen bak.
zak|Daar doe je boodschappen in.
mand|Daar zitten de appels in.
ladder|Daarmee klim je omhoog.
telefoon|Daarmee bel je iemand.
computer|Daarop kun je typen en spelen.
tablet|Plat scherm om op te tikken.
radio|Daar komt muziek uit.
paraplu|Die houdt je droog in de regen.
jurk|Kleding uit één stuk.
blouse|Dun bovenstuk met knoopjes.
shirt|Bovenstuk zonder knopen.
vest|Trui met een rits of knopen.
regenjas|Jas voor als het regent.
hoed|Hoofddeksel met een rand.
riem|Die houdt je broek op.
slipper|Open schoen voor op het strand.
sandaal|Zomerschoen met bandjes.
onderbroek|Die draag je onder je broek.
badpak|Daarin ga je zwemmen.
bikini|Zwemkleding uit twee delen.
knoop|Rond dingetje aan je jas.
rits|Die trek je omhoog om je jas dicht te doen.
mouw|Daar zit je arm in.
kraag|Rand om je nek aan een overhemd.
veter|Daarmee strik je je schoen.
bril|Die draag je om beter te zien.
ketting|Sieraad om je nek.
ring|Sieraad om je vinger.
horloge|Klokje om je pols.
hoofd|Daar zitten je ogen en oren aan.
gezicht|De voorkant van je hoofd.
wang|Je hebt er twee, naast je neus.
kin|Onder je mond.
tong|Daarmee proef je.
keel|Daar gaat je eten doorheen.
schouder|Tussen je nek en je arm.
elleboog|Middenin je arm.
pols|Tussen je arm en je hand.
vinger|Je hebt er tien.
duim|De dikste vinger.
nagel|Hard stukje op je vinger.
teen|Een vinger aan je voet.
hiel|De achterkant van je voet.
enkel|Tussen je voet en je been.
billen|Daar zit je op.
borst|De voorkant van je bovenlijf.
navel|Kuiltje in je buik.
huid|Die zit om je hele lichaam.
bloed|Rood en het stroomt door je lichaam.
bot|Hard stuk van je skelet.
hart|Het klopt in je borst.
pleister|Die plak je op een wondje.
snot|Komt uit je neus als je verkouden bent.
zweet|Water op je huid als je het warm hebt.
tranen|Die komen uit je ogen als je huilt.
meester|Hij geeft les in de klas.
leerling|Een kind op school.
potlood|Daarmee teken je.
stift|Viltpen.
liniaal|Daarmee trek je rechte lijnen.
schrift|Boekje om in te schrijven.
etui|Daar zitten je pennen in.
rugzak|Tas op je rug.
papier|Daar schrijf je op.
plakband|Doorzichtig plakkend lint.
verf|Daarmee schilder je.
kwast|Daarmee verf je een plaatje.
tekening|Plaatje dat je zelf maakt.
som|Twee plus twee is er een.
rekenen|Plussen en minnen.
lezen|Dat doe je met een boek.
letter|A en B zijn er voorbeelden van.
woord|Groepje letters.
zin|Woorden met een punt erachter.
verhaal|Dat lees je in een boek.
gym|Sportles op school.
gymzaal|Daar heb je gymles.
toets|Daarmee laat je zien wat je weet.
huiswerk|Schoolwerk voor thuis.
schommel|Daar zwaai je mee heen en weer.
glijbaan|Daar glij je vanaf.
wip|Speeltoestel voor twee: op en neer.
zandbak|Daar speel je met een schepje.
schep|Daarmee graaf je.
knikker|Klein glazen balletje.
tol|Speelgoed dat ronddraait.
jojo|Speelgoed aan een touwtje.
lego|Blokjes om mee te bouwen.
voetbal|Sport met een bal en twee doelen.
doel|Daar schop je de bal in.
tennis|Sport met een racket.
zwemmen|Dat doe je in het zwembad.
zwembad|Daar kun je zwemmen.
fietsen|Rijden op je fiets.
schaatsen|Glijden op het ijs.
hockey|Sport met een stick.
judo|Japanse sport op een mat.
dansen|Bewegen op muziek.
turnen|Sport op de mat en de balk.
winnen|Als je de eerste bent.
lucht|Daar vliegen de vogels.
hemel|Daar staan de sterren.
bliksem|Felle flits bij onweer.
donder|Harde knal bij onweer.
onweer|Bliksem en donder.
vorst|Als het vriest.
plas|Water op straat na de regen.
modder|Natte bruine aarde.
schelp|Die vind je op het strand.
golf|Water dat naar het strand rolt.
eiland|Land met water eromheen.
rivier|Water dat naar zee stroomt.
sloot|Smal water langs het weiland.
vijver|Klein meertje in de tuin of het park.
heuvel|Kleine berg.
grot|Een gat in een berg.
duin|Zandheuvel bij de zee.
woestijn|Heel droog land met zand.
oerwoud|Dicht bos met apen.
struik|Kleine boom.
tulp|Bloem uit Nederland.
roos|Rode bloem met doornen.
madelief|Klein wit bloempje in het gras.
eikel|Nootje van de eik.
kastanje|Glimmend bruin nootje in de herfst.
zaad|Daaruit groeit een plant.
aarde|Grond waar planten in groeien.
vuur|Heet en rood.
rook|Grijze wolk boven een vuur.
licht|Het tegenovergestelde van donker.
schaduw|Donkere plek als je voor de zon staat.
straat|Daar rijden de auto's.
weg|Daar rijd je over.
stoep|Daar loop je naast de weg.
fietspad|Weg voor fietsers.
stoplicht|Rood, oranje en groen.
zebrapad|Witte strepen om over te steken.
rotonde|Rond kruispunt.
truck|Grote auto voor spullen.
tractor|Rijdt op de boerderij.
politie|Die vangt boeven.
station|Daar stopt de trein.
haven|Daar liggen de schepen.
stad|Grote plaats met veel huizen.
dorp|Kleine plaats.
park|Groen plekje in de stad.
kerk|Gebouw met een toren en klokken.
toren|Heel hoog gebouw.
kasteel|Daar woont een koning.
molen|Gebouw met wieken.
bakker|Daar koop je brood.
slager|Daar koop je vlees.
bieb|Daar leen je boeken.
museum|Daar kijk je naar kunst.
bioscoop|Daar kijk je een film.
camping|Daar sta je met je tent.
hotel|Daar slaap je op vakantie.
mama|Je moeder.
papa|Je vader.
moeder|Mama.
vader|Papa.
ouders|Je vader en moeder.
kind|Een jongen of een meisje.
jongen|Een kleine man.
meisje|Een kleine vrouw.
man|Een volwassen jongen.
vrouw|Een volwassen meisje.
neef|De zoon van je oom of tante.
nicht|De dochter van je oom of tante.
buurman|Hij woont naast je.
kapper|Die knipt je haar.
piloot|Die vliegt een vliegtuig.
kapitein|De baas op een schip.
schilder|Die verft een huis.
visser|Die vangt vissen.
tandarts|Die kijkt naar je tanden.
zuster|Helpt de dokter in het ziekenhuis.
postbode|Die brengt de brieven.
boef|Iemand die dingen steelt.
dief|Iemand die steelt.
ridder|Vechter met een zwaard.
prinses|De dochter van de koning.
koningin|De vrouw van de koning.
tovenaar|Iemand die kan toveren.
fee|Klein figuurtje met vleugels dat kan toveren.
kabouter|Mannetje met een puntmuts.
piraat|Zeerover met een ooglap.
cowboy|Man op een paard met een lasso.
monster|Eng beest.
vampier|Eng figuur met puntige tanden.
kerstman|Hij brengt cadeaus met een slee.
paashaas|Hij verstopt eieren.
rennen|Heel snel lopen.
springen|Omhoog gaan met je benen.
klimmen|Omhoog gaan in een boom.
vallen|Op de grond terechtkomen.
zitten|Dat doe je op een stoel.
staan|Dat doe je op je voeten.
liggen|Dat doe je in bed.
dromen|Dat doe je als je slaapt.
drinken|Dat doe je met water.
koken|Eten maken op het fornuis.
bakken|Een taart maken in de oven.
snijden|Dat doe je met een mes.
proeven|Dat doe je met je tong.
ruiken|Dat doe je met je neus.
kijken|Dat doe je met je ogen.
horen|Dat doe je met je oren.
voelen|Dat doe je met je vingers.
praten|Met je mond woorden zeggen.
roepen|Hard iets zeggen.
kleuren|Een kleurplaat mooi maken.
knippen|Dat doe je met een schaar.
plakken|Dat doe je met lijm.
bouwen|Een huis of een toren maken.
graven|Met een schep een gat maken.
gooien|Een bal door de lucht laten gaan.
vangen|Een bal pakken die naar je toe komt.
schoppen|Met je voet tegen de bal.
duwen|Iets van je af bewegen.
trekken|Iets naar je toe halen.
dragen|Iets vasthouden en meenemen.
pakken|Iets vastnemen.
geven|Iets aan een ander laten hebben.
krijgen|Wat je doet met een cadeau.
kopen|Dat doe je in de winkel.
betalen|Geld geven voor iets.
wassen|Schoonmaken met water en zeep.
poetsen|Dat doe je met je tanden.
wachten|Blijven tot het je beurt is.
zoeken|Proberen iets te vinden.
vinden|Ontdekken wat je zocht.
helpen|Iemand een handje geven.
denken|Dat doe je met je hoofd.
weten|Iets in je hoofd hebben.
leren|Dat doe je op school.
tellen|Een, twee, drie, vier...
fluiten|Met je lippen een liedje maken.
blazen|Zo doe je een kaarsje uit.
bellen|Iemand aan de telefoon roepen.
vliegen|Wat een vogel doet.
rijden|Dat doe je met de auto.
varen|Dat doe je met een boot.
wandelen|Rustig lopen in het bos.
groeien|Groter worden.
breken|Kapot gaan.
maken|Iets in elkaar zetten.
openen|Een deur open doen.
sluiten|Een deur dicht doen.
beginnen|Starten.
stoppen|Ophouden.
lang|Het tegenovergestelde van kort.
kort|Het tegenovergestelde van lang.
dik|Het tegenovergestelde van dun.
dun|Het tegenovergestelde van dik.
zwaar|Het tegenovergestelde van licht.
breed|Het tegenovergestelde van smal.
smal|Het tegenovergestelde van breed.
laag|Het tegenovergestelde van hoog.
diep|Zo is de oceaan: ver naar beneden.
nieuw|Het tegenovergestelde van oud.
jong|Het tegenovergestelde van oud.
mooi|Het tegenovergestelde van lelijk.
lelijk|Niet mooi.
lief|Aardig en vriendelijk.
stout|Ondeugend.
boos|Het tegenovergestelde van blij.
bang|Als je schrikt van een spook.
moe|Als je wilt slapen.
ziek|Als je koorts hebt.
gezond|Niet ziek.
honger|Dat heb je als je wilt eten.
dorst|Dat heb je als je wilt drinken.
droog|Het tegenovergestelde van nat.
schoon|Het tegenovergestelde van vies.
vies|Het tegenovergestelde van schoon.
heet|Heel erg warm.
lauw|Niet warm en niet koud.
zacht|Het tegenovergestelde van hard.
hard|Het tegenovergestelde van zacht.
luid|Hard, zoals een toeter.
stil|Zonder geluid.
donker|Zo is het 's nachts.
vol|Het tegenovergestelde van leeg.
leeg|Het tegenovergestelde van vol.
rijk|Met heel veel geld.
sterk|Met veel spierkracht.
zwak|Het tegenovergestelde van sterk.
slim|Iemand die veel weet.
dom|Het tegenovergestelde van slim.
grappig|Om te lachen.
saai|Niet leuk.
leuk|Wat je fijn vindt.
lekker|Zo smaakt een ijsje.
zoet|Zo smaakt suiker.
zuur|Zo smaakt een citroen.
bitter|Zo smaakt koffie zonder suiker.
scherp|Zo is een mes.
rond|Zoals een bal.
plat|Zoals een pannenkoek.
vierkant|Vier even lange kanten.
recht|Niet krom.
krom|Niet recht.
open|Niet dicht.
dicht|Niet open.
vroeg|Het tegenovergestelde van laat.
laat|Het tegenovergestelde van vroeg.
ver|Niet dichtbij.
dichtbij|Niet ver weg.
links|Het tegenovergestelde van rechts.
rechts|Het tegenovergestelde van links.
boven|Het tegenovergestelde van onder.
onder|Het tegenovergestelde van boven.
binnen|Het tegenovergestelde van buiten.
buiten|Het tegenovergestelde van binnen.
voor|Het tegenovergestelde van achter.
achter|Het tegenovergestelde van voor.
veel|Het tegenovergestelde van weinig.
weinig|Het tegenovergestelde van veel.
alles|Het tegenovergestelde van niets.
niets|Het tegenovergestelde van alles.
ja|Het tegenovergestelde van nee.
nee|Het tegenovergestelde van ja.
maandag|De eerste schooldag van de week.
dinsdag|De dag na maandag.
woensdag|Midden in de week.
vrijdag|De laatste schooldag van de week.
zaterdag|De eerste dag van het weekend.
zondag|De laatste dag van het weekend.
ochtend|Het begin van de dag.
middag|Na de lunch.
avond|Na de middag, als het donker wordt.
vandaag|Deze dag.
morgen|De dag na vandaag.
gisteren|De dag voor vandaag.
minuut|Zestig seconden.
seconde|Heel kort stukje tijd.
maand|Ongeveer dertig dagen.
nul|Niks: 0.
twaalf|Tien plus twee.
twintig|Tien plus tien.
honderd|Tien keer tien.
zeven|Vier plus drie.
een|Het eerste getal.
cirkel|Ronde vorm.
driehoek|Vorm met drie punten.
lijn|Een streep.
punt|Komt achter een zin.
slinger|Feestversiering aan het plafond.
muziek|Liedjes en geluid van instrumenten.
film|Die kijk je in de bioscoop.
tekenfilm|Film met getekende poppetjes.
sprookje|Verhaal dat begint met 'Er was eens'.
schat|Kist vol goud.
goud|Geel en heel duur metaal.
kroon|Die draagt een koning op zijn hoofd.
zwaard|Wapen van een ridder.
vakantie|Vrije weken zonder school.
koffer|Daar stop je je kleren in voor de reis.
tent|Daar slaap je in op de camping.
picknick|Eten op een kleedje buiten.
camera|Daarmee maak je foto's.
post|Brieven en pakjes.
pakje|Een cadeautje.
vlag|Doek aan een paal met de kleuren van een land.
`);
})();
