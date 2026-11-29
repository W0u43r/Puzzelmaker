/*
 * Extra korte Engelse woorden (3 en 4 letters), vooral voor de woordladder.
 * Ze komen ook in de kruiswoordpuzzel en de woordzoeker terecht.
 * Per regel: word|clue|Nederlandse vertaling
 */
(function () {
const EN = window.Puzzel.wordbank.en;
const add = (level, text) => { EN[level] = (EN[level] || "") + "\n" + text; };

add(2, `
bat|An animal that flies at night.|vleermuis
mat|You wipe your feet on it.|mat
fat|Not thin.|dik
pan|You cook an egg in it.|pan
man|A grown-up boy.|man
can|A tin for soup or cola.|blik
fan|It blows cool air.|ventilator
ran|Run, run, ...! (yesterday)|rende
tan|Brown skin after the sun.|bruine kleur
pin|A small sharp thing for paper.|speld
bin|You throw rubbish in it.|afvalbak
fin|A fish swims with it.|vin
win|Be number one in a game.|winnen
tin|A metal can.|blik
hot|Not cold.|heet
pot|You cook soup in it.|pan
dot|A very small round spot.|stip
cot|A small bed for a baby.|kinderbedje
hop|Jump on one leg.|hinkelen
top|The highest part.|top
mop|You clean the floor with it.|dweil
cup|You drink tea from it.|kopje
pup|A young dog.|puppy
cut|Do it with scissors.|knippen
nut|A squirrel eats it.|noot
hut|A small simple house.|hut
bun|A small round bread.|broodje
fun|Something you enjoy.|plezier
gun|A weapon that shoots.|geweer
mud|Wet dirt.|modder
bud|A flower before it opens.|knop
mug|A big cup.|mok
hug|Put your arms around someone.|knuffel
rug|A small carpet.|kleedje
jug|You pour milk from it.|kan
bug|A small insect.|beestje
big|Very large.|groot
dig|Make a hole in the ground.|graven
wig|False hair.|pruik
fig|A sweet purple fruit.|vijg
fog|Thick grey air.|mist
log|A piece of a tree trunk.|boomstam
hog|A big pig.|varken
jog|Run slowly for sport.|joggen
beg|Ask very nicely, please, please!|smeken
peg|You hang washing with it.|wasknijper
red|The colour of a tomato.|rood
rod|A long thin stick.|staaf
nod|Move your head to say yes.|knikken
sad|Not happy.|verdrietig
bad|Not good.|slecht
dad|Your father.|papa
mad|Very angry.|boos
lip|Part of your mouth.|lip
hip|Where your leg meets your body.|heup
zip|It closes your coat.|rits
sip|A very small drink.|slokje
tip|The end of your finger.|punt
tap|Water comes out of it.|kraan
map|It shows the roads.|kaart
nap|A short sleep.|dutje
gap|An open space between two things.|gat
lap|Where a cat sits when you sit.|schoot
tag|A label on clothes.|label
bag|You carry things in it.|tas
rag|An old cloth.|lap
wag|A happy dog does this with its tail.|kwispelen
kid|A child.|kind
lid|It goes on top of a pot.|deksel
rib|A bone in your chest.|rib
rob|Steal from someone.|beroven
job|Work you get paid for.|baan
cub|A young bear or lion.|welp
tub|A big bath.|kuip
rub|Move your hand over and over.|wrijven
gum|You chew it.|kauwgom
sum|1 + 1 = 2|som
hum|Sing with your mouth closed.|neuriën
ham|Meat on a sandwich.|ham
ram|A male sheep.|ram
jar|A glass pot for jam.|pot
bar|A place to buy drinks.|bar
far|Not near.|ver
car|It has four wheels and drives on the road.|auto
pet|An animal at home.|huisdier
net|You catch fish with it.|net
wet|Not dry.|nat
jet|A fast plane.|straalvliegtuig
get|Receive.|krijgen
let|Allow.|laten
set|A group of things that go together.|set
bet|Play for money.|wedden
ten|9 + 1|tien
hen|A female chicken.|kip
den|An animal's home.|hol
men|More than one man.|mannen
pen|You write with it.|pen
hit|Strike hard.|slaan
kit|A set of tools.|set
pit|A hole in the ground.|kuil
fit|Healthy and strong.|fit
sit|Do it on a chair.|zitten
hat|You wear it on your head.|hoed
cat|It says miaow.|kat
rat|A big mouse.|rat
pat|Touch softly with your hand.|aaien
sat|Sit, sit, ... (yesterday)|zat
`);

add(3, `
cold|Not warm.|koud
gold|A yellow precious metal.|goud
hold|Keep in your hand.|vasthouden
fold|Bend paper in two.|vouwen
told|Tell, tell, ... (yesterday)|vertelde
bold|Brave, not shy.|moedig
cake|You eat it on your birthday.|taart
lake|Water with land all around.|meer
make|Build or create.|maken
take|Pick up and carry.|nemen
wake|Stop sleeping.|wakker worden
rake|A garden tool for leaves.|hark
bake|Make bread in the oven.|bakken
like|Enjoy.|leuk vinden
hike|A long walk in nature.|trektocht
bike|It has two wheels and pedals.|fiets
bone|A dog likes to chew on it.|bot
cone|An ice cream holder.|hoorntje
tone|The sound of a voice.|toon
hall|A big room for meetings.|zaal
ball|You kick it.|bal
tall|Very high.|lang
wall|Part of a house.|muur
call|Phone someone.|bellen
fall|Drop to the ground.|vallen
bell|It rings.|bel
tell|Say to someone.|vertellen
well|A deep hole for water.|put
sell|Give for money.|verkopen
fill|Make full.|vullen
hill|A small mountain.|heuvel
mill|It grinds wheat into flour.|molen
pill|Medicine you swallow.|pil
dish|A plate or a meal.|schaal
wish|You make one on your birthday.|wens
hand|It has five fingers.|hand
band|A group that plays music.|band
land|Not sea.|land
sand|You find it on the beach.|zand
wand|A magic stick.|toverstaf
bear|A big brown animal.|beer
dear|Loved.|lief
hear|Do it with your ears.|horen
near|Close by.|dichtbij
wear|Put on clothes.|dragen
fear|Being afraid.|angst
year|365 days.|jaar
book|You read it.|boek
cook|Make food.|koken
look|Use your eyes.|kijken
hook|You hang a coat on it.|haak
took|Take, take, ... (yesterday)|nam
boat|It floats on water.|boot
coat|Warm clothes for outside.|jas
goat|A farm animal with horns.|geit
rain|Water from the sky.|regen
pain|It hurts.|pijn
main|Most important.|belangrijkste
ring|You wear it on your finger.|ring
king|He wears a crown.|koning
sing|Make music with your voice.|zingen
wing|A bird flies with it.|vleugel
sock|You wear it on your foot.|sok
lock|You need a key for it.|slot
rock|A big stone.|rots
nest|A bird's home.|nest
best|Better than all the rest.|beste
rest|Take a break.|rusten
test|An exam at school.|toets
vest|Clothes without sleeves.|hemd
game|Something you play.|spel
name|What people call you.|naam
same|Not different.|hetzelfde
came|Come, come, ... (yesterday)|kwam
mile|1.6 kilometres.|mijl
tile|A flat square on the floor.|tegel
file|A folder on a computer.|bestand
pile|A heap of things.|stapel
fire|It is hot and burns.|vuur
wire|A thin metal string.|draad
tire|Become sleepy and weak.|moe worden
card|You send one on a birthday.|kaart
hard|Not soft.|hard
farm|Cows and pigs live there.|boerderij
harm|Hurt.|kwaad
warm|Not cold.|warm
word|A group of letters with a meaning.|woord
cord|A thick string.|koord
door|You open it to go in.|deur
poor|Not rich.|arm
meat|Food from an animal.|vlees
heat|Strong warmth.|hitte
seat|A place to sit.|zitplaats
beat|Hit again and again.|slaan
neat|Clean and tidy.|netjes
feet|You have two of them.|voeten
meet|See someone and say hello.|ontmoeten
boot|A high shoe.|laars
root|The part of a plant under the ground.|wortel
moon|You see it at night.|maan
soon|In a short time.|binnenkort
noon|Twelve o'clock in the day.|middag
cool|A bit cold.|koel
pool|You swim in it.|zwembad
fool|A silly person.|dwaas
tool|A hammer, for example.|gereedschap
wool|It comes from a sheep.|wol
ship|A very big boat.|schip
shop|You buy things there.|winkel
chop|Cut with an axe.|hakken
chip|A thin fried slice of potato.|chip
milk|A white drink from a cow.|melk
silk|Soft shiny cloth.|zijde
wild|Not tame.|wild
mild|Not strong.|mild
wind|Moving air.|wind
kind|Nice and friendly.|aardig
find|Discover.|vinden
mind|Your thoughts.|geest
fast|Very quick.|snel
last|At the end.|laatste
past|The time before now.|verleden
cast|The actors in a film.|cast
rose|A flower with thorns.|roos
nose|You smell with it.|neus
hose|A long tube for water.|tuinslang
mice|More than one mouse.|muizen
nice|Friendly and good.|aardig
rice|White grains you cook.|rijst
dice|You roll them in a game.|dobbelstenen
time|What the clock tells.|tijd
lime|A small green lemon.|limoen
lamp|It gives light.|lamp
camp|Sleep in tents.|kamp
damp|A little wet.|vochtig
duck|It says quack.|eend
luck|Good fortune.|geluk
read|Look at words in a book.|lezen
road|Cars drive on it.|weg
load|A heavy amount to carry.|lading
toad|An ugly frog.|pad
bath|You wash in it.|bad
path|A small road for walking.|pad
math|Sums and numbers.|wiskunde
wave|Water moving on the sea.|golf
cave|A hole in a mountain.|grot
save|Keep safe.|redden
gave|Give, give, ... (yesterday)|gaf
tree|It has leaves and a trunk.|boom
free|It costs nothing.|gratis
coin|Round money.|munt
join|Become part of a group.|meedoen
hair|It grows on your head.|haar
fair|Honest and right.|eerlijk
pair|Two things that go together.|paar
mail|Letters in your letterbox.|post
nail|You hit it with a hammer.|spijker
tail|A dog wags it.|staart
sail|Part of a boat that catches wind.|zeil
bowl|You eat cereal from it.|kom
fowl|Chickens and ducks.|gevogelte
cart|A small wagon.|kar
part|A piece of something.|deel
dart|A small arrow you throw.|pijltje
card|Play it in a game.|kaart
dog|It barks.|hond
dot|A small round spot.|stip
fox|A red animal with a bushy tail.|vos
box|You put things in it.|doos
`);
})();
