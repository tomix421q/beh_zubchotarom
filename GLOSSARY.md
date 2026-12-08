# Beh Zubrohlava

Web bežeckých pretekov Beh Zubrohlavom: verejné stránky ročníkov a administrácia, v ktorej klub spravuje obsah sám.

## Language

**Ročník**:
Jedno vydanie pretekov v určitom roku, s vlastným dátumom, trasami, štatistikami a textami.
_Avoid_: Edícia, event

**Aktuálny ročník**:
Ročník s najvyšším rokom; ukazuje sa na domovskej stránke. Admin ho nevyberá.
_Avoid_: Hlavný ročník, posledný ročník

**Info o ročníku**:
Text ročníka (príbeh, propozície) a jeho štatistiky. Zobrazuje sa na stránke ročníka, nie na domovskej stránke; tam k nemu vedie tlačidlo vedľa registrácie, ktorého nápis si organizátor môže zmeniť.
_Avoid_: Popis, detail ročníka

**Sponzori**:
Pás s logami partnerov pretekov v pätičke každej stránky, v dvoch riadkoch. Jeden zoznam platí pre všetky ročníky.
_Avoid_: Partneri, footer

**Vzhľad**:
Spoločný názov pre logo, pozadie a fotky slidera, teda veci, ktoré určujú, ako web vyzerá na všetkých stránkach alebo na domovskej stránke. Má vlastnú stránku v administrácii.
_Avoid_: Médiá, Fotky (logo a pozadie nie sú fotky)

**Pozadie**:
Video a obrázok na pozadí celého webu. Video sa raz prehrá po načítaní stránky, obrázok ho nahrádza, keď sa video nedá alebo nestihne prehrať.
_Avoid_: Background, hero video

**Farba textu**:
Jedna zo štyroch pevných farieb (Červená, Žltá, Zelená, Sivá), ktorou organizátor zvýrazní časť textu ročníka, registrácie alebo kontaktu. Ľubovoľnú farbu si zvoliť nemôže.
_Avoid_: Upozornenie (pôvodný jediný červený štýl), vlastná farba

**Obtekanie**:
Obrázok v texte umiestnený vľavo alebo vpravo, okolo ktorého tečie text. Platí len na širších obrazovkách, na mobile má obrázok vždy celú šírku.
_Avoid_: Float, zarovnanie textu

**Rozcestník**:
Úvodná stránka administrácie `/admin` s dlaždicami vedúcimi na jednotlivé časti (Ročníky, Vzhľad, Sponzori, Trasy, V číslach, O nás, Kontakt).
_Avoid_: Dashboard, prehľad

**O nás**:
Príbeh klubu a zakladateľov, jeden text spoločný pre celý web. Nie je to Kontakt (rýchle údaje a mapa) ani Info o ročníku (text jedného ročníka).
_Avoid_: About, Klub

**Trasy**:
Stránka `/trasy` s nepovinným úvodným textom a kartami jednotlivých trás. Jedna pre celý web, nie je viazaná na ročník. Stará tabuľka `Route` (trasy ročníka) sa už nepoužíva a ostáva v databáze len kvôli produkčnej DB.
_Avoid_: Mapa (ako názov stránky), Trasa ročníka

**Trasa**:
Trať jednej kategórie (napríklad Dospelí, Deti) s vlastnou stránkou `/trasy/[id]`: názov, krátky popis, nepovinná mapa (Mapy.cz alebo Google Maps), text a nepovinný súbor GPX na stiahnutie. Na stránke Trasy je to karta s náhľadom mapy. V kóde `Course`, v databáze tabuľka `GpxFile`, ktorá predtým držala len súbory GPX.
_Avoid_: Súbor GPX (ako názov celej trasy), Route

**V číslach**:
Stránka `/v-cislach`, zoznam blokov v poradí, ktoré určí organizátor. Jedna pre celý web, nie je viazaná na ročník, lebo grafy porovnávajú ročníky medzi sebou. Nie sú to štatistiky ročníka (páry názov a hodnota v Info o ročníku) ani Návštevnosť (počty návštev webu v administrácii).
_Avoid_: Štatistiky, Analytika, Grafy (ako názov stránky)

**Blok**:
Jedna položka stránky V číslach: nepovinný názov, nepovinný text a nepovinný graf pod ním. Musí mať aspoň text alebo graf. Blok len s textom slúži ako úvod alebo predel medzi grafmi.
_Avoid_: Textový blok a graf ako dva rôzne druhy, sekcia

**Graf**:
Graf, ktorý organizátor vytvorí v externej bezplatnej službe (Datawrapper, Flourish, Looker Studio, Google Sheets) a do bloku vloží jeho kód alebo odkaz. Na webe sa zobrazí v jednej z troch výšok: Nízka, Stredná, Vysoká.
_Avoid_: Štatistika, embed
