# RÚZ Open API – Dokumentácia

## Obsah

- [Úvod](#úvod)
- [Služby pre zoznam identifikátorov](#služby-pre-zoznam-identifikátorov)
- [Služby pre počet zostávajúcich identifikátorov](#služby-pre-počet-zostávajúcich-identifikátorov)
- [Služby pre detaily](#služby-pre-detaily)
- [Služby pre šablóny účtovných výkazov](#služby-pre-šablóny-účtovných-výkazov)
- [Služby pre číselníky](#služby-pre-číselníky)
- [Zdroje dát](#zdroje-dát)
- [Licencia](#licencia)
- [Zmeny vo verzii API](#zmeny-vo-verzii-api)

---

## Úvod

Verejné RÚZ Open API poskytuje možnosť získať verejne dostupné údaje (t.j. všetko, čo je poskytované portálom registeruz.sk) v podobe vhodnej na spracovanie, konkrétne vo formáte JSON.

> **Obrázok 1:** Dátový model zobrazuje vzťahy medzi objektmi používanými službami API.

### Skupiny služieb

Služby je možné rozdeliť do troch skupín:

1. **Zoznamy identifikátorov** – slúžia na stiahnutie identifikátorov pre jednotlivé typy údajov, tieto sa následne použijú na prístup k detailom
2. **Detail entity** – obsahuje detailné atribúty entity pre daný identifikátor
3. **Číselníky** – zoznamy číselníkových údajov, ktorých zdrojom je ŠÚSR

### Aktualizácia údajov

Údaje sú dostupné prostredníctvom API v rovnakom okamihu ako sú dostupné prostredníctvom GUI. Údaje sú v RÚZ aktualizované resp. prijímané v priebehu celého dňa a prostredníctvom API sú dostupné okamžite od okamihu ich prijatia/aktualizácie. Teda služby môžu pri zadaní rovnakých parametrov v rôznych okamihoch dňa poskytovať rôzne výsledky (typicky môže dopyt neskôr v priebehu dňa obsahovať viac údajov, ale pri správnych pravidelných inkrementálnych dopytoch sú vždy dostupné všetky pridané/zmenené údaje od daného dátumu).

### Spôsob poskytovania údajov

- Všetky dátumy sú textové reťazce formátované v súlade s ISO 8601 ako `RRRR-MM-DD`
- Obdobia uvedené na titulnej strane výkazu sú textové reťazce formátované v súlade s ISO 8601 ako `RRRR-MM`
- Všetky odkazy na číselníkové hodnoty sa udávajú pomocou kódu danej položky (viac viď [Číselníky](#služby-pre-číselníky))
- Atribúty bez hodnoty (s hodnotou `null`) nie sú zahrnuté do odpovede. Toto platí pre jednoduché atribúty aj pre zoznamy. Napr. ak účtovná jednotka neobsahuje `idUctovnychZavierok`, znamená to, že pre ňu nie sú evidované žiadne závierky (alebo nie sú verejne dostupné, viď FAQ)
- Ak je požiadavka nesprávne formulovaná (chýbajúce alebo nesprávne formátované parametre), bude vrátený kód **HTTP 400 Bad Request**. Telo odpovede môže obsahovať vysvetlenie
- Ak neexistuje konkrétny požadovaný údaj (neexistujúce id), bude vrátený kód **HTTP 404 Not Found**
- Údaj `datumPoslednejUpravy` (používaný pre dopytovanie podľa `zmenene-od`) sa týka len konkrétnej entity a nie jej logických väzieb
- Pre zoznamy, kde sa zadáva `zmenene-od`, platí, že budú získané všetky údaje (postupne po stránkach v poradí podľa id), ktoré boli zmenené buď v daný deň alebo kedykoľvek neskôr
- Verzia API sa objavuje v HTTP hlavičke `X-API-Version` (napr. `X-API-Version: 1.2`), z JSONu bol vypustený atribút `verziaApi`

### Odporúčaný spôsob postupného sťahovania

1. **Prvé sťahovanie:** Získajte všetky údaje zadaním dostatočne dávneho dátumu pre `zmenene-od`, napríklad: `zmenene-od=2000-01-01`
2. **Poznámka:** Je dôležité poznačiť si dátum, kedy bolo začaté získavanie údajov (napr. `2014-02-14`)
3. **Opakované sťahovanie:** Použite dopyt s `zmenene-od=2014-02-14`. Opäť si poznačte dátum začiatku sťahovania aktualizácií (napr. `2014-03-08`) pre ďalší cyklus
4. **V rámci jedného dňa:** Možné využiť `zmenene-od=2014-02-18T12:59:59Z` – budú vrátené iba záznamy zmenené od zadaného dátumu a času vrátane
5. Implementácia môže zaznamenávať jeden spoločný dátum pre všetky zoznamy, alebo per zoznam
6. Pre malý zoznam účtovných jednotiek: periodicky spravte dopyt na dané účtovné jednotky podľa ich id a prejdite ich údaje do hĺbky

### Mazanie údajov v RÚZ

- Údaje v RÚZ typicky iba pribúdajú a nemali by byť mazané, z technických príčin sa tak ale stať môže
- Id danej entity sa objaví v zozname zmenených záznamov
- Po prístupe na detail zmazanej entity sa vráti skrátený zoznam atribútov: `id`, `datumPoslednejUpravy` a `stav`

```json
{"id":316853,"datumPoslednejUpravy":"2013-08-21","stav":"ZMAZANÉ"}
```

- Ak je zmazaná entita, sú zmazané aj všetky jej podúdaje
- Zmazanie výkazu nespôsobí nastavenie dátumu zmeny účtovnej závierky; zmazanie závierky nenastaví zmenu účtovnej jednotky
- Zmazanie príloh výkazu spôsobuje nastavenie zmeny účtovného výkazu. Pri priamom sťahovaní zmazanej prílohy systém vráti HTTP 404
- Šablóny výkazov nikdy nie sú mazané
- Vo výnimočných prípadoch sa môže stať, že údaj zmizne z verejnej časti bez stopy

### Iné poznámky

- **Prílohy výkazov:** Sprístupňované mimo API cez URL `/domain/financialreport/attachment/id-prilohy`. Zoznam id príloh je uvedený v detaile reportu (`/api/uctovny-vykaz`)
- **PDF:** URL `/domain/financialreport/pdf/id-vykazu` – vygenerované PDF zhodné s detailom výkazu cez API (len vizualizácia, žiadne dáta navyše)

---

## Služby pre zoznam identifikátorov

Služby sú navrhnuté na inkrementálne dopytovanie zoznamov nových/zmenených entít podľa jednotlivých ich typov (účtovné jednotky, účtovné závierky, výročné správy, účtovné výkazy).

### URL služieb

- `/api/uctovne-jednotky`
- `/api/uctovne-zavierky`
- `/api/uctovne-vykazy`
- `/api/vyrocne-spravy`

### Parametre (spoločné)

| Parameter          | Povinný | Popis                                                                                                            |
| ------------------ | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `zmenene-od`       | Áno     | Zoznam identifikátorov zmenených v daný dátum alebo neskôr. Formáty: `yyyy-MM-dd` alebo `yyyy-MM-dd'T'hh:mm:ssZ` |
| `pokracovat-za-id` | Nie     | Zoznam identifikátorov väčších ako zadaný identifikátor                                                          |
| `max-zaznamov`     | Nie     | Počet záznamov (max 10000, prednastavené 1000)                                                                   |

### Parametre len pre `/api/uctovne-jednotky`

- `ico` – nepovinný
- `dic` – nepovinný
- `pravna-forma` – nepovinný, kód právnej formy (viď Číselníky)

### Príklady vstupu

```
/api/uctovne-jednotky?zmenene-od=2000-01-01&pokracovat-za-id=1&max-zaznamov=100&ico=17319617&pravna-forma=701
/api/uctovne-zavierky?zmenene-od=2000-01-01
/api/uctovne-vykazy?zmenene-od=2000-01-01
/api/vyrocne-spravy?zmenene-od=2000-01-01
```

### Formát odpovede

- **`id`** – zoznam identifikátorov (celé číslo, max 10 cifier). Prázdny zoznam ak žiadny nevyhovuje
- **`existujeDalsieId`** – boolean, `true` ak existujú ďalšie identifikátory

Ďalšiu stránku získať opakovaním dopytu s `pokracovat-za-id=xxx` (posledný id z obdržaného zoznamu).

**Príklad výstupu:**

```json
{"id":[1001,7148,8221,8222,8223,9911,12700], "existujeDalsieId": true}
```

---

## Služby pre počet zostávajúcich identifikátorov

Služby vracajú počty zostávajúcich identifikátorov pre jednotlivé typy entít. Nie sú nutné pre použitie služieb pre zoznamy identifikátorov.

### URL služieb

- `/api/zostavajuce-id/uctovne-jednotky`
- `/api/zostavajuce-id/uctovne-zavierky`
- `/api/zostavajuce-id/uctovne-vykazy`
- `/api/zostavajuce-id/vyrocne-spravy`

### Parametre

Rovnaké ako prislúchajúce služby pre zoznam identifikátorov (okrem `max-zaznamov`).

### Príklady vstupu

```
/api/zostavajuce-id/uctovne-jednotky?zmenene-od=2000-01-01&pokracovat-za-id=1&ico=17319617&pravna-forma=701
/api/zostavajuce-id/uctovne-zavierky?zmenene-od=2000-01-01
/api/zostavajuce-id/uctovne-vykazy?zmenene-od=2000-01-01
/api/zostavajuce-id/vyrocne-spravy?zmenene-od=2000-01-01
```

### Formát odpovede

- **`pocetZostavajucichId`** – počet zostávajúcich identifikátorov

**Príklad výstupu:**

```json
{"pocetZostavajucichId":10}
```

---

## Služby pre detaily

Tieto služby vrátia detaily jednej entity. Všetky majú jeden povinný parameter:

- **`id`** – identifikátor entity (celé číslo, max 10 cifier)

### Účtovná jednotka

**URL:** `/api/uctovna-jednotka`

**Príklad:** `/api/uctovna-jednotka?id=336953`

#### Atribúty výstupu

| Atribút                                                          | Typ     | Popis                           |
| ---------------------------------------------------------------- | ------- | ------------------------------- |
| `id`                                                             | integer | Identifikátor účtovnej jednotky |
| `ico`                                                            | string  | IČO (8 znakov)                  |
| `dic`                                                            | string  | DIČ (10 znakov)                 |
| `sid`                                                            | string  | SID (max 5 znakov)              |
| `nazovUJ`                                                        | string  | Názov (max 500 znakov)          |
| `mesto`, `ulica`, `psc`                                          | string  | Adresa                          |
| `datumZalozenia`, `datumZrusenia`                                | string  | RRRR-MM-DD                      |
| `pravnaForma`, `skNace`, `velkostOrganizacie`, `druhVlastnictva` | string  | Kódy (viď Číselníky)            |
| `kraj`, `okres`, `sidlo`                                         | string  | Sídlo – kódy (viď Číselníky)    |
| `konsolidovana`                                                  | boolean | Obsahuje konsolidovanú závierku |
| `idUctovnychZavierok`                                            | array   | Id súvisiacich závierok         |
| `idVyrocnychSprav`                                               | array   | Id súvisiacich výročných správ  |
| `zdrojDat`                                                       | string  | Kód zdroja (viď Zdroje dát)     |
| `datumPoslednejUpravy`                                           | string  | RRRR-MM-DD                      |

**Príklad výstupu:**

```json
{
  "id":336953,"skNace":"84110","konsolidovana":true,"ico":"00603481","dic":"2020372596",
  "nazovUJ":"Hlavné mesto Slovenskej republiky Bratislava",
  "mesto":"Bratislava - mestská časť Staré Mesto",
  "ulica":"Primaciálne námestie 1","psc":"81499",
  "datumPoslednejUpravy":"2012-11-14","datumZalozenia":"1991-01-01",
  "pravnaForma":"801","velkostOrganizacie":"25","druhVlastnictva":"5",
  "kraj":"1","okres":"SK0101","sidlo":"528595",
  "zdrojDat":"ŠÚSR","idUctovnychZavierok":[340867,497509,1100864,726508,727630,1296603]
}
```

### Účtovná závierka

**URL:** `/api/uctovna-zavierka`

**Príklad:** `/api/uctovna-zavierka?id=340867`

#### Atribúty výstupu

| Atribút                                                                  | Typ     | Popis                                                   |
| ------------------------------------------------------------------------ | ------- | ------------------------------------------------------- |
| `id`                                                                     | integer | Identifikátor závierky                                  |
| `obdobieOd`, `obdobieDo`                                                 | string  | RRRR-MM                                                 |
| `datumPodania`, `datumZostavenia`, `datumSchvalenia`, `datumZostaveniaK` | string  | RRRR-MM-DD                                              |
| `datumPrilozeniaSpravyAuditora`                                          | string  | RRRR-MM-DD                                              |
| `nazovFondu`                                                             | string  | Názov fondu (ak závierka fondu)                         |
| `leiKod`                                                                 | string  | LEI kód (20 znakov)                                     |
| `idUJ`                                                                   | integer | Id účtovnej jednotky                                    |
| `konsolidovana`                                                          | boolean | Konsolidovaná závierka                                  |
| `konsolidovanaZavierkaUstrednejStatnejSpravy`                            | boolean | Závierka ústrednej štátnej správy                       |
| `suhrnnaUctovnaZavierkaVerejnejSpravy`                                   | boolean | Súhrnná závierka verejnej správy                        |
| `typ`                                                                    | string  | "Riadna", "Mimoriadna", "Priebežná" alebo "Kombinovaná" |
| `idUctovnychVykazov`                                                     | array   | Id súvisiacich výkazov                                  |
| `zdrojDat`, `datumPoslednejUpravy`                                       | string  |                                                         |

**Príklad výstupu:**

```json
{
  "id":340867,"datumPoslednejUpravy":"2011-12-08","zdrojDat":"FRSR",
  "obdobieOd":"2009-01","obdobieDo":"2009-12",
  "idUJ":336953,"konsolidovana":false,"typ":"Riadna",
  "idUctovnychVykazov":[686260,680247]
}
```

### Účtovný výkaz

**URL:** `/api/uctovny-vykaz`

**Príklad:** `/api/uctovny-vykaz?id=686260`

#### Atribúty výstupu

| Atribút                            | Typ     | Popis                                                                       |
| ---------------------------------- | ------- | --------------------------------------------------------------------------- |
| `id`                               | integer | Identifikátor výkazu                                                        |
| `idUctovnejZavierky`               | integer | Id závierky (ak patrí závierke)                                             |
| `idVyrocnejSpravy`                 | integer | Id výročnej správy (ak patrí správe)                                        |
| `idSablony`                        | integer | Id šablóny                                                                  |
| `mena`                             | string  | Mena výkazu (celé eurá, tisíce, ...)                                        |
| `kodDanovehoUradu`                 | string  | Kód daňového úradu                                                          |
| `pristupnostDat`                   | string  | "Verejné", "Verejné prílohy" alebo "Neverejné"                              |
| `prilohy`                          | array   | Pole príloh (id, meno, mimeType, velkostPrilohy, pocetStran, digest, jazyk) |
| `obsah`                            | object  | `titulnaStrana` + `tabulky`                                                 |
| `zdrojDat`, `datumPoslednejUpravy` | string  |                                                                             |

**Prílohy:** Stiahnuť cez `/domain/financialreport/attachment/id-prilohy`

**Obsah – titulnaStrana:** nazovUctovnejJednotky, ico, dic, sid, adresa, miestoPodnikania, pravnaForma, skNace, typZavierky, konsolidovana, typUctovnejJednotky, oznacenieObchodnehoRegistra, nazovSpravcovskehoFondu, leiKod, obdobieOd/Do, predchadzajuceObdobieOd/Do, dátumy.

**Obsah – tabulky:** nazov (objekt s lokalizáciou), data (pole číselných reťazcov).

> V krycom liste: ENTITY_LEGAL_FORM, ENTITY_SK_NACE, ENTITY_ORGANIZATION_SIZE, ENTITY_OWNERSHIP = kódy z číselníka Klasifikácií; ENTITY_DOMICILE, ENTITY_COUNTY, ENTITY_DISTRICT = kódy z číselníka Lokácie.

**Príklad výstupu:**

```json
{
  "id":686260,
  "datumPoslednejUpravy":"2013-07-31",
  "zdrojDat":"DataCentrum",
  "idUctovnejZavierky":340867,
  "idSablony":98,
  "obsah":{
    "titulnaStrana":{
      "ico":"00603481",
      "obdobieOd":"2009-01",
      "obdobieDo":"2009-12",
      "nazovUctovnejJednotky":"Hlavné mesto Slovenskej republiky Bratislava",
      "adresa":{"ulica":"Primaciálne námestie 1","psc":"94131","mesto":"Bratislava - mestská časť Staré Mesto"},
      "typZavierky":"Riadna"
    },
    "tabulky":[
      {"nazov":"Náklady","data":["4248919","17058","145116521","216375501"]},
      {"nazov":"Výnosy","data":["12222937","425982","130597430","51660772"]}
    ]
  },
  "prilohy":[
    {
      "id":214469,
      "digest":"5c4db0a4b4af7126fe1a48aa3f51fe8deae8be9d7f8b0526f92bb4a55eee9dc2",
      "mimeType":"image/tiff",
      "meno":"POD101_2022773060_IR_2009_617_2010_501653.TIF",
      "velkostPrilohy":203499,
      "pocetStran":4
    }
  ]
}
```

### Výročná správa

**URL:** `/api/vyrocna-sprava`

**Príklad:** `/api/vyrocna-sprava?id=2613005`

#### Atribúty výstupu

| Atribút                            | Typ     | Popis                                                                                                                    |
| ---------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `id`                               | integer | Identifikátor výročnej správy                                                                                            |
| `nazovUJ`                          | string  | Názov účtovnej jednotky (max 500 znakov)                                                                                 |
| `typ`                              | string  | "Ročná finančná správa", "Individuálna výročná správa", "Konsolidovaná výročná správa" alebo "Súhrnná výročná správa SR" |
| `nazovFondu`, `leiKod`             | string  |                                                                                                                          |
| `obdobieOd`, `obdobieDo`           | string  | RRRR-MM                                                                                                                  |
| `datumPodania`, `datumZostaveniaK` | string  | RRRR-MM-DD                                                                                                               |
| `pristupnostDat`                   | string  | "Verejné" alebo "Neverejné"                                                                                              |
| `prilohy`                          | array   | id, meno, mimeType, velkostPrilohy, digest                                                                               |
| `idUctovnychVykazov`               | array   | Id súvisiacich výkazov                                                                                                   |
| `idUJ`                             | integer | Id účtovnej jednotky                                                                                                     |
| `zdrojDat`, `datumPoslednejUpravy` | string  |                                                                                                                          |

**Príklad výstupu:**

```json
{
  "id":316853,
  "nazovUJ":"Continental Matador Rubber, s.r.o.",
  "datumPoslednejUpravy":"2013-08-21",
  "zdrojDat":"FRSR",
  "obdobieOd":"2011-01",
  "obdobieDo":"2011-12",
  "datumPodania":"2013-01-01",
  "idUJ":635004,
  "typ":"Individuálna výročná správa",
  "rok":2011,
  "prilohy":[{
    "id":217769,
    "digest":"5c4db0a4b4af7126fe1a48aa3f51fe8deae8be9d7f8b0526f92bb4a55eee9dc2",
    "mimeType":"image/tiff",
    "meno":"POD201_4045546120_IR_2011_617_2013_538566.TIF",
    "velkostPrilohy":296519
  }]
}
```

---

## Služby pre šablóny účtovných výkazov

Šablóna účtovného výkazu definuje obsah tabuľkovej časti výkazu. Niektoré šablóny sú pseudošablóny pre výkazy, ktoré nie je možné inak zaradiť (napr. IFRS závierky) – tieto nemajú dostupné štruktúrované dáta.

### Šablóna účtovného výkazu

**URL:** `/api/sablona`

**Parameter:** `id` – identifikátor šablóny (povinný)

**Príklad:** `/api/sablona?id=7`

#### Atribúty výstupu

- `id` – identifikátor šablóny
- `nazov` – názov (max 100 znakov)
- `nariadenieMF` – označenie nariadenia MF
- `platneOd`, `platneDo` – RRRR-MM-DD
- `tabulky` – zoznam s `nazov`, `hlavicka` (text, riadok, stlpec, sirkaStlpca, vyskaRiadku), `riadky` (oznacenie, cisloRiadku, text)

**Príklad výstupu:**

```json
{
  "id":7,
  "nazov":"Úč FO 1-01",
  "nariadenieMF":"MF/27076/1/2007-74/1",
  "platneOd":"2009-01-01",
  "tabulky":[
    {
      "nazov":{"sk":"Príjmy"},
      "hlavicka":[{"text":{"sk":"Príjmy"},"riadok":1,"stlpec":1,"sirkaStlpca":1,"vyskaRiadku":1}],
      "riadky":[{"text":{"sk":"Predaj tovaru"},"cisloRiadku":1}]
    },
    {
      "nazov":{"sk":"Výdavky"},
      "hlavicka":[{"text":{"sk":"Výdavky"},"riadok":1,"stlpec":1,"sirkaStlpca":1,"vyskaRiadku":1}],
      "riadky":[{"text":{"sk":"Nákup materiálu"},"cisloRiadku":5}]
    }
  ]
}
```

### Šablóny účtovných výkazov (všetky)

**URL:** `/api/sablony`

Bez parametrov. Vráti pole všetkých existujúcich šablón.

**Príklad výstupu:**

```json
{
  "sablony":[
    {"id":7,"nazov":"Úč FO 1-01","nariadenieMF":"MF/27076/1/2007-74/1","platneOd":"2009-01-01"},
    {"id":8,"nazov":"...","nariadenieMF":"...","platneOd":"..."}
  ]
}
```

---

## Služby pre číselníky

Číselníky vychádzajú z údajov ŠÚSR. Zobrazujú sa vždy celé, bez parametrov.

**Atribúty objektov:** `kod`, `nazov` (objekt s lokalizáciami), `nadradenaLokacia` (len pre lokácie)

### Klasifikácie

| URL                         | ŠÚSR číselník |
| --------------------------- | ------------- |
| `/api/pravne-formy`         | 0056/FORMA    |
| `/api/sk-nace`              | 5205/SKNACE5  |
| `/api/druhy-vlastnictva`    | 0036/DRVLST   |
| `/api/velkosti-organizacie` | 0073/KATP97   |

**Príklad výstupu (klasifikácie):**

```json
{
  "klasifikacie":[
    {"nazov":{"en":"Not ascertained yet","sk":"Zatiaľ nezistené"},"kod":"0"},
    {"nazov":{"en":"Private inland","sk":"Súkromné tuzemské"},"kod":"2"},
    {"nazov":{"en":"State-owned","sk":"Štátne"},"kod":"4"},
    {"nazov":{"en":"Municipality-owned","sk":"Vlastníctvo územnej samosprávy"},"kod":"5"}
  ]
}
```

### Lokácie

| URL           | ŠÚSR číselník |
| ------------- | ------------- |
| `/api/kraje`  | 0023/RSUJ3    |
| `/api/okresy` | 0024/LSUJ1    |
| `/api/sidla`  | 0025/LSUJ2    |

**Príklad výstupu (lokácie):**

```json
{
  "lokacie":[
    {"nazov":{"en":"Region of Bratislava","sk":"Bratislavský kraj"},"kod":"1"},
    {"nazov":{"en":"Region of Trnava","sk":"Trnavský kraj"},"kod":"2"}
  ]
}
```

---

## Zdroje dát

Pevne daný zoznam (hodnota v JSON – vysvetlenie za pomlčkou nie je súčasťou odpovede):

| Kód  | Zdroj                                       |
| ---- | ------------------------------------------- |
| SUSR | Štatistický úrad Slovenskej republiky       |
| SP   | Systém štátnej pokladnice                   |
| DC   | DataCentrum                                 |
| FRSR | Finančné riaditeľstvo Slovenskej republiky  |
| JUS  | Jednotné účtovníctvo štátu                  |
| OVSR | Obchodný vestník Slovenskej republiky       |
| CKS  | Centrálny konsolidačný systém               |
| SAM  | Rozpočtový informačný systém pre samosprávu |

---

## Licencia

Všetky dáta v rámci RÚZ Open API sú zverejňované pod licenciou **CC0**.

---

## Zmeny vo verzii API

### 1.1 (1.3.2014)
- Pridaná podpora pre zmazané entity
- Verzia API v HTTP hlavičke `X-API-Version`, z JSONu vypustený atribút `verziaApi`

### 1.2 (5.6.2014)
- Pridané `konsolidovanaZavierkaUstrednejStatnejSpravy` a `suhrnnaUctovnaZavierkaVerejnejSpravy`
- Zmena názvu krycieho listu na titulnú stranu

### 1.3 (18.5.2015)
- Pridané atribúty titulnej strany: `typUctovnejJednotky`, `oznacenieObchodnehoRegistra`, `nazovSpravcovskehoFondu`, `leiKod`
- Nový zdroj dát: SAM

### 1.4 (13.8.2015)
- Odstránený atribút `krajina` v účtovnej jednotke
- Pridaný `nazovFondu` do detailu účtovnej závierky

### 1.5 (13.10.2015)
- Nový typ výročnej správy: "Súhrnná výročná správa SR"

### 1.6 (16.12.2015)
- Pridaný `datumZostaveniaK` do detailu účtovnej závierky
- V `obdobieOd`/`obdobieDo` sa už neuvádza deň (závierka aj výročná správa)

### 1.7 (15.2.2016)
- Pridaný `leiKod` do detailu účtovnej závierky a výročnej správy
- Pridaný `nazovFondu` do detailu výročnej správy

### 1.8 (9.6.2016)
- Atribút `jazyk` presunutý k atribútom v poli `prilohy`

### 1.9 (23.2.2017)
- Zdroje dát v skrátenom tvare
- Pridaný `idUctovnychVykazov` a `datumZostaveniaK` do detailu výročnej správy

### 2.0 (5.9.2017)
- Pridaný `idVyrocnejSpravy` do detailu účtovného výkazu

### 2.1 (30.8.2018)
- Podpora pre neverejné výročné správy, závierky a výkazy
- Pridaný atribút `pristupnostDat`
- Atribút `nazov` v tabuľke je objekt (lokalizácia → text)

### 2.2 (12.5.2020)
- `nadradenaLokacia` zmenený z čísla na textový reťazec

### 2.3 (2.3.2021)
- Odstránený `pocetZostavajucichId` z odpovede zoznamov – oddelené do samostatných služieb

### 2.4 (15.3.2021)
- Pridaný `existujeDalsieId` do odpovede zoznamov
- Atribút `id` vždy v JSON-e (aj pri prázdnom zozname)
- Nová služba `/api/sablony`
- Formát `zmenene-od`: `yyyy-MM-dd'T'hh:mm:ssZ`

### 2.5 (31.5.2024)
- Odstránené `nazovUJ`, `ico`, `dic` z odpovede detailu účtovnej závierky
- Pridaný stav "Neverejná" pre účtovné jednotky presunuté do neverejnej časti (§ 23 ods. 8 zákona č. 431/2002 Z. z.)
