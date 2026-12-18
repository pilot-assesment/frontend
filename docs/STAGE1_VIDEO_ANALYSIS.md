# Stage 1 játékelemzés

A videó alapján 15 feladattípus alkotja a megvalósítandó Stage 1 gyakorlófeladatokat, a koordinációs és az angol részfeladatokat külön számolva. A feladatok célja, bemenete, válaszadási módja és igazolt időkorlátja megmarad. A változatosságot új feladattartalom adja; a megjelenés a korábban megbeszélt egyszerű, síkbeli, rajzolt stílus.

Forrás: a felhasználó által átadott `C:\Users\user\Downloads\2026-10-15 12-38-34.mp4`, időtartam 03:01:48.6. Az alábbi időpontok ellenőrzött képkockákra mutatnak, nem feltétlenül a fejezetek pontos kezdetére. Az elemzés időbélyeges áttekintő képekből, kinagyított feladatleírásokból és játékmenet-mintákból készült. A teljes hangsáv tartalmi átírása és a beszédtempó mérése még nincs elvégezve.

Megvalósítási frissítés (2026-11-27): a 12 új önálló játék és a három koordinációs mód elkészült. A darabszámok, tartalmi készlet és ellenőrzések a [README feladatleltárában](../README.md#stage-1-question-inventory) szerepelnek. Ez a dokumentum a forráselemzést és annak korlátait rögzíti. A videóban látható kiválasztott vagy beírt válaszok nem hivatalos megoldókulcsok. A forrás vizsgázóknak szóló utasításai a játékszabályok értelmezéséhez tartoznak; nem adnak külön utasításokat a fejlesztőnek.

## Feladattérkép

| Ellenőrzött időpont | Feladat | Megőrzendő mechanika | Leírásból igazolt mennyiség és idő |
|---|---|---|---|
| 00:06:05 | Mental Arithmetics | Hallott művelet fejben kiszámítása, számbemenet | 20 feladat; 20 perc összesen, feladatonként 20 mp válaszidő |
| 00:14:00 és 00:16:00 | Concentration | Két számjegyből eredményképzés a kijelzett szabály szerint | 150 feladat; összesen 9 perc |
| 00:28:00 | Analytical Thinking | Szimbólumkódhoz illő betűminták kiválasztása | 25 feladat; összesen 10 perc |
| 00:52:00 | Spatial Orientation II | Elforgatott analóg óra leolvasása egyetlen számlapjelölés alapján | 50 feladat; összesen 10 perc |
| 01:04:30 | Spatial Orientation III | Kocka megjelölt lapjának követése hallott forgatások során | 20 feladat; összesen 10 perc |
| 01:14:00 | Visual Perception | Hat műszer szűrése, leolvasása, majd felidézése | 30 feladat; 15 perc összesen; 4 mp feltétel, 5 mp műszermegjelenítés |
| 01:22:50 | Acoustic Memory | Hallott számjegysor visszaadása eredeti sorrendben | 20 sorozat: 10×7, 5×8 és 5×9 számjegy; összesen 30 perc |
| 01:31:00 | Hand-Eye Coordination | Labda megtartása a billenthető rúd kijelölt részén | Játékképen 7 szint |
| 01:36:00 | Multitasking | Egyensúlyozás és közben színjelzések megválaszolása | Játékképen 7 szint |
| 01:41:20 | Adaptability | Ugyanaz az egyensúlyozás felcserélt irányítással | Játékképen 7 szint |
| 01:46:00 | English Vocabulary | Szókincset mérő feleletválasztás | 20 feladat; 4 perc |
| 01:50:00 | English Grammar | Nyelvtani feleletválasztás | 20 feladat; 4 perc |
| 01:55:45, játékmenet 01:59:30 | English Comprehension | Rövid szöveg elolvasása, utána válasz a kérdésre | 5 feladat; 90 mp olvasás + 30 mp válasz |
| 02:12:00 | Mathematics and Logics | Számolási és logikai feladatok, köztük több részből álló kérdések | 11 feladat; 35 perc |
| 02:32:00 | Physics | Fizikai számítások és ábrák értelmezése | 15 feladat; 40 perc |

A videóban látható személyazonosítás, eszközellenőrzés és hosszú szünetek nem gyakorlójátékok. Spatial Orientation I feladatot az áttekintett anyagban nem azonosítottam; a II és III elnevezés önmagában nem igazolja egy további feladat szabályait.

## Mental Arithmetics

A játékos meghallgat egy matematikai kifejezést, fejben kiszámolja, majd begépeli az egész eredményt. A műveleti sorrend számít. A leírás 20 feladatot és mindegyiknél 20 másodperces válaszidőt ír elő.

A gyakorlóban saját, ellenőrizhető eredményű kifejezéseket kell előállítani. A hangos bemenet maradjon hangos: a kifejezés megjelenítése a megoldás közben megváltoztatná a feladatot. A további képkockavizsgálat alapján két másodperc felkészülés után hang következik; a 20 másodperces válaszablak a hang végétől indul. A teljes időkeret 20 perc (00:07:00 teljes képkocka). Az angol gépi beszédet a felhasználó jóváhagyta; a pontos eredeti beszédtempó nem követelmény.

## Concentration

Két egyjegyű szám és az aktuális szabály látható. A játékos ezekből két számjegyből álló választ képez. A szabály játék közben is olvasható; nem kell hozzá külön szabálymemória-feladatot hozzáadni. A 150 feladatra közös 9 perces időkeret jut.

Legyen a két szám `a` és `b`, az összeg utolsó számjegye `s = (a+b) mod 10`, a nemnegatív különbség `d = abs(a-b)`.

| Szabály | Első komponens | Második számjegy |
|---|---|---|
| 1 | s | d |
| 2 | d | s |
| 3 | a−b, negatív is lehet | s |
| 4 | b−a, negatív is lehet | s |

A harmadik és negyedik szabály leírása kifejezetten engedi a negatív első komponenst. A felhasználó megerősítette: −3 és 7 összefűzése −37. A szabályok előjeles különbséget használnak. A numerikus javítás a vezető nulla nélküli, azonos értékű választ is elfogadja.

Új feladatként a két szám és a négy szabály kombinációi változhatnak. A jelenlegi alkalmazás színes koordinációs módja ettől különálló játék.

## Analytical Thinking

Egy szimbólumsorhoz öt lehetséges szó vagy betűsor tartozik. A szimbólumok és a betűk ismétlődési mintájának egyezését kell felismerni. A bevezető egy vagy több megfelelő válasz kiválasztását is említi; a felületnek ezt támogatnia kell, még ha egy adott feladatnak csak egy helyes megoldása van is.

Új, saját példa: az `@ # @ % %` kód `A B A C C` ismétlődési mintát jelent. Az azonos pozíciókon álló szimbólumoknak azonos betűk felelnek meg. A teljes minta vizsgálandó, nem pusztán az eltérő karakterek darabszáma. A generátornak ellenőrzött helyes és hibás alternatívákat kell készítenie; az öt választási lehetőség megmarad.

A videóban bejelölt válasz helyessége nincs igazolva. A javítást a mintaszabályból kell kiszámítani.

## Spatial Orientation II

Az óra elforgatott, és csak egy számlapszám látható. Először ebből kell meghatározni a számlap tájolását, majd leolvasni az időt. A válasz 12 órás `HH:MM` formátumú.

A leírás szerint mindkét mutató az ötperces osztások helyére mutat. Az óramutató itt az órát jelölő osztáson áll; nem szabad a hagyományos órák perccel arányosan előrehaladó óramutatóját alkalmazni. A percmutató ötperces értékeket jelez. A látható szám a számlappal együtt elfordulhat.

Új feladatot az idő, az elforgatás és az egyetlen látható számlapszám kombinációja ad. A 12 mindig felül történő megjelenítése vagy a teljes számlap feliratozása elvenné a térbeli feladat lényegét.

## Spatial Orientation III

A kiinduló kockának egy lapja jelölt. A játékos hallott fel, le, balra és jobbra forgatásokat követ fejben, majd megadja, hová került a jel. Két forgástengely szerepel a leírásban. A játékmenetben a hang lejátszását jelző képernyő után számbevitellel kérik a végső helyzetet.

A válaszkódok 01:07:00-kor olvashatók:

| Kód | Lap |
|---|---|
| 1 | Felső |
| 2 | Jobb |
| 3 | Alsó |
| 4 | Bal |
| 5 | Elülső |
| 6 | Hátsó |

A forgatásokat a megoldás közben nem szabad animációval megmutatni. A megvalósítás a kezdőlapot is felolvassa; up az elülső lapot felülre, right jobbra forgatja. Négy–hét negyedfordulatot generál, saját feladattartalomként, nem a forrás teljes hangsorkészletének rekonstruálásaként. A 01:06:35–01:07:11 mintában a hang előtt nincs külön kezdőkockát mutató játékképernyő. A teljes időkeret 10 perc; válaszadás után Next léptet tovább, visszalépés nincs.

## Visual Perception

A játékos először megkapja a keresési feltételt, például egy adott színű és középső jelű műszercsoportot. Ezután hat egyszerű mutatós műszert lát öt másodpercig. Az ábrák eltűnése után hat számjeggyel válaszol.

A műszerek három, kettő, egy elrendezésben jelennek meg. A válasz sorrendje soronként balról jobbra, fentről lefelé halad. A feltételnek megfelelő műszernél a mutató értékét, a többinél nullát kell megadni. A ritkás skálafeliratok között a köztes értéket is le kell olvasni. A javítás számjegyenként történik; hibás vagy hiányzó pozícióra nem jár pont.

Meg kell tartani a szín és alak szerinti szűrést, a hat műszert, az öt másodperces expozíciót és az eltüntetés utáni felidézést. A nullák miatt a válasz karakterlánc, nem egyetlen egész szám. Új tartalomként a szűrőfeltétel, skála, jel és mutatóállás változhat.

## Acoustic Memory

Hallott számjegyeket kell ugyanabban a sorrendben visszaadni. Az első tíz sor hétjegyű, a következő öt nyolcjegyű, az utolsó öt kilencjegyű. A bemenet formázásától függetlenül a számjegyek sorrendje és a vezető nullák megőrzendők.

A megoldás alatt nem jelenhet meg a számsor vizuálisan. A fordított sorrendben felidézés másik feladat lenne, ezért nem válthatja fel az eredeti módot. Új sorozatok korlátlanul generálhatók. A teljes képkockán 30 perces közös keret látható (01:24:45). Két másodperc felkészülés után hang, majd Next gombbal lezárt válasz következik; nincs külön válaszidőkorlát és nincs visszalépés. Az angol gépi felolvasást a felhasználó elfogadta, az eredeti hangközök pontos egyezése nélkül.

## Koordinációs feladatok

A bevezető három részt nevez meg. Mindhárom közös célja, hogy a labda minél tovább a billenthető rúd kijelölt részén legyen. A képernyőn hét szint szerepel.

| Rész | Irányítás és kiegészítés |
|---|---|
| Hand-Eye Coordination | P: óramutató szerint; W: ellentétesen; Space: új labda |
| Multitasking | Azonos egyensúlyozás; G: zöld, Y: sárga, R: piros fényjelzés |
| Adaptability | Felcserélt billentyűk: W óramutató szerint, P ellentétesen; Space új labda |

A Multitasking leírása jobb oldali jelzést ír, a megvizsgált játékképen bal oldalon jelenik meg. Az egyidejű egyetlen jelzés és a színhez tartozó billentyű a biztos mechanika. A korábban egyeztetett gyakorlóbeállításban a jelzés két oldala váltakozhat, egyszerre csak egy legyen aktív.

A felhasználó korábbi kérései továbbra is érvényesek: egy billentyűlenyomás egy határozott lökés; teljes körbefordulás; a labda leválhat és pattanhat; Space csak a labdát cseréli; új labda a középső rész fölül érkezik; nincs játékhelyzettől függő kamerakicsinyítés; célon tartáskor a rúd színt vált; pattogáskor a rúd széleinél sem hatolhat át a labda.

A jelenlegi 30 másodperc/szint, a célhelyek sorrendje és a fizikai együtthatók korábbi saját gyakorlóbeállítások. Ezeket nem szabad a videóból pontosan kimért eredeti értékként feltüntetni. A meglévő Mixed mód megtartható kiegészítő gyakorlatként, de a forrásban látott három rész közé nem sorolható.

## Angol feladatok

Vocabulary: húsz szókincsfeladat négy perc alatt, feleletválasztással. Grammar: húsz nyelvtani feladat négy perc alatt. A két részben a leírás szerint vissza lehet térni a korábbi kérdésekhez.

Comprehension: öt rövid olvasmány. Egy szöveg elolvasására legfeljebb 90 másodperc, az azt követő kérdés megválaszolására 30 másodperc jut. A játékos korábban is befejezheti az olvasást a megfelelő gombbal. A megfigyelt feladat olvasott szöveg értése; nem hang utáni szövegértés.

Saját angol mondatok, hihető hibás alternatívák és új rövid olvasmányok szükségesek. A kérdéseknél egyértelműen megoldható, ellenőrzött helyes választ kell megadni. A gyakorló értékelésében a szókincs, nyelvtan és olvasott szöveg értése külön eredményt kapjon.

## Mathematics and Logics

Tizenegy kérdésre 35 perc jut. Vannak begépelendő válaszok és feleletválasztós feladatok. Az utolsó két kérdés több részmegoldást kér; ezeket nem szabad egyetlen egyszerű rádiógombos kérdéssé összevonni. A korábbi kérdések áttekinthetők. A forrás számológép, papír és toll használatát megengedi.

A megfigyelt minták között mértékegység-átváltással összekötött sebesség–idő–távolság feladat és összetett algebrai egyenlet szerepel. Ez nem a teljes témalista. A képletjelöléseket és a tizedespont kezelését röviden, egyértelműen kell közölni. Új kérdések ugyanazon gondolatmenettel, eltérő számokkal készülhetnek; az összetett kérdéseknél a részek külön ellenőrizhetők legyenek.

## Physics

Tizenöt kérdésre 40 perc jut. Egy helyes megoldás tartozik minden kérdéshez, de a beviteli forma nem kizárólag feleletválasztás: 02:42:00-kor számbemenetes erőszámítás is látható. A korábbi válaszok áttekinthetők, számológép és jegyzet engedélyezett; alapértelmezésben SI-mértékegységekkel dolgozik.

Biztosan megfigyelt témák: erővektor komponense, emelő egyensúlya és erő/gyorsulás számítása. Saját, egyszerű vonalas ábrákat és új adatokat kell használni. Az ábrákon a geometriai viszonyok, irányok és mértékegységek maradjanak olvashatók a rajzolt stílus mellett is. A videó nem igazol teljes fizikatémakört vagy hivatalos témasúlyokat.

## Megvalósítási következmények

A közös felület rövid feladatleírást, szükség esetén egy példát, Start gombot, játék közben feladatszámot és időjelzést, végül eredményt tartalmazzon. Nem kell marketingbekezdés, díszítő panel vagy 3D-effekt. A feladat megértéséhez szükséges szöveg természetesen megmarad. Az adhely a közös keretben legyen, ne takarja a feladatot.

A nehézségi és bővített gyakorlóbeállítások különüljenek el az igazolt eredeti menettől. A videóból ismert darabszámok és időkorlátok legyenek visszaállíthatók; egy hosszabb vagy gyorsabb gyakorlás ne tűnjön az eredeti beállításnak. Eredmények csak a munkamenet memóriájában éljenek, a meglévő projektelvekkel összhangban.

A háttérbe kerüléskor kért megállítás az új feladatoknál is érvényes. Hangos vagy röviden megmutatott inger megszakításakor ne járjon automatikus újrahallgatás vagy újramegtekintés ugyanarra a pontozott feladatra: a megszakított próbát érvénytelenként kell kezelni, és folytatáskor új, azonos nehézségű próbát adni. Ez saját gyakorlóalkalmazásunk döntése, nem a forrásból igazolt vizsgaszabály.

A pontozás mutassa a helyes válaszokat, kihagyásokat és releváns részpontokat. A műszerek esetében a forrás kifejezetten pozíciónkénti javítást ír. Más modulok pontos részpontozása, negatív pontjai, összesített súlyai és megfelelési határai nem ismertek; a saját gyakorlóeredményt nem szabad hivatalos vizsgaeredménynek nevezni.

## Az elemzés alapján megvalósított változások

| Korábbi állapot | Elkészült változás |
|---|---|
| A Hand-Eye egyik módjának neve Concentration | A színes mód felületi neve Multitasking; az önálló Concentration saját számos feladat |
| R/G/B színbillentyűk | Az eredeti módhoz G/Y/R és zöld/sárga/piros |
| Reversed elnevezés | A videó szerinti név Adaptability; régi útvonal kompatibilitása megőrizhető |
| Négy részes Full Practice, benne Mixed | Három részes eredeti koordinációs sorozat; Mixed külön kiegészítésként |
| A többi Stage 1 feladat Coming Soon | Mind a 12 önálló feladattípus motorja, bevezetője, eredménye és API-konfigurációja elkészült |

A meglévő megjelenés és a javított rúd–labda ütközés megtartandó. A változtatásoknál a backend konfigurációkat új Flyway migrációkkal kell bővíteni, a korábbi migrációk átírása nélkül. A részletes technikai eljárás az `ADDING_AN_EXERCISE.md` dokumentumban található.

## Ellenőrzési feltételek

1. Minden igazolt darabszám, expozíció és időkorlát a megfelelő fázist zárja le; lejárat után a válasz már nem változhat.
2. Számjegysoroknál és műszerválaszoknál a vezető nulla megmarad.
3. A mintafelismerés az ismétlődési pozíciókat ellenőrzi; a saját kérdésekhez számított megoldás tartozik.
4. Az órán a tájolás és a mutatók együtt változnak; az óramutató a forrás szerinti osztáson marad.
5. A kockánál a négy azonos negyedfordulat és az egymást követő ellentétes forgatások visszaadják a kiinduló helyzetet; a hang és a belső forgatássor egyezik.
6. A memóriafeladatok megoldása közben a stimulus nem marad olvasható, és lezárt fázisból nem szivároghat át egy későn lefutó időzítő vagy hang.
7. A koordináció három eredeti része helyes irányítást és G/Y/R színválaszt használ. A rúd széleinél, sarkainál és forgás közben is marad ütközésvizsgálat.
8. A visszalépést engedő kérdéssorok megőrzik a válaszokat és a közös időkeretet. Az összetett matematikai feladatok részválaszai külön tárolhatók.

## A rekonstrukció korlátai

- Az eredeti beszélő és beszédtempó nem kerül másolásra; a felhasználó elfogadta az angol gépi hangot.
- A generált kockasorok hossza, az új matematika/fizika feladatok számai és az angol szövegek saját gyakorlótartalmak. A teljes eredeti feladatbank és nehézségi eloszlás nem ismert.
- A koordináció szintidői, célváltási sorrendje és fizikai együtthatói a korábbi saját beállításokat tartják meg; nem videóból pontosan visszamért értékek.
- A hivatalos összesített pontozás, súlyozás és megfelelési határ nincs rekonstruálva. A felület saját gyakorlóeredményt mutat.

A további teljes képkockák tisztázták a hangos modulok és a műszerek közös időkeretét, a visszalépési lehetőségeket és a minták többes kiválasztását. A negatív összefűzést a felhasználó tisztázta. A műszerek skálája 1–8, óramutató szerint; a válaszfázist Next vagy a közös 15 perces keret zárja le.

## 2026-12-19 – A két felvétel célzott újraellenőrzése

A Stage 1 felvétel kiválasztott képkockáin a korábbinál sűrűbb mintavétellel ellenőriztem az alábbi feladatokat. A témalista a látott vizsgasorra vonatkozik. A számok, szövegek és megoldások saját gyakorlópéldák. Egyetlen véletlenszerű kör a teljes készlet egy részét tartalmazza.

- 01:22:45–01:25:15, Acoustic Memory. Egy hétjegyű mintában (01:23:10-től) a hangkezdetek kb. 0,76–1,04 másodpercenként követték egymást, a belső csendek 0,43–0,46 másodpercesek voltak. A böngésző hangjának hossza eltérhet. A csúszka, a pozíciónkénti 1 pont, a kihagyott helyre írható kérdőjel és a 155 pontos maximum saját gyakorlófunkció.
- 01:45:55–01:54:15, angol. A korábbi definíciók mellett mondatba illő szavak, igekötős igék, szókapcsolatok, hasonló szavak megkülönböztetése, két hiányzó szó, igeidők, feltételes módok, vonatkozó és beágyazott mondatok, szokások, igenévi és főnévi igenévi szerkezetek.
- 01:54:15–02:03:00, szövegértés. Öt olvasmány után tények, mennyiségek és igaz állítások felismerése. Az új történetekben dátumok, adatok és kivételek is számítanak.
- 02:11:50–02:31:30, matek 1–11. Egyenlőtlenség, kifejezések összevetése, behelyettesítés és műveleti sorrend, lineáris egyenlet, számjegyek sorrendtartó törlése, logikai azonosság, négyzetes kifejezés átrendezése, jelterjedés átváltással, négyzetszámok, helyettesítéssel megoldható negyedfokú egyenlet, négyzetgyök értelmezési tartománya. A 11. képernyőn intervallumok láthatók, a bevezető az utolsó két kérdést részfeladatosként említi. A gyakorló mindkettőt három külön részre bontja.
- 02:31:55–03:01:05, fizika 1–15. Gravitációs gyorsulás kerekítése, erő és gyorsulás, sebesség és súly SI-egysége, vektorok és komponensek, emelő, g nagysága, energiaátalakítás, átlagsebesség, hőátadás, súlyerő, lendületmegmaradás, sebességváltozás és erő, súrlódásos lejtő. A 60°-os lejtőn a függőleges magasság és a lejtő hossza különbözik.
- Stage 2, 01:10:00 és 01:33:50–01:35:50. A Cognitive Foundation emlékezeti blokkban válaszlehetőségek közül kell választani. A számjegyenkénti pontozás és a beszédtempó beállítása a Stage 1 szabad beviteles Acoustic Memory feladatára vonatkozik.
