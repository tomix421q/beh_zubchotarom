# 07-charts-page.md

Status: needs-decision (nezačaté, len návrh)

## 1. Cieľ (Goal)

Zákazník je milovník grafov. Chce si ich vytvárať v externej **bezplatnej** službe a do webu ich len vkladať, bez programovania. Grafy majú vlastnú stránku pre celý web, nie sú pri ročníku: ročníky sa aj tak porovnávajú medzi sebou, takže väzba na jeden ročník by bola nejednoznačná. Súčasné štatistiky ročníka (`EditionStat`) sa nemenia.

## 2. Rozhodnutia

- **Stránka:** jedna verejná stránka pre celý web, v menu hneď za Ročníky. Prázdna stránka ukáže text, že grafy pribudnú.
- **Zoznam grafov:** názov, vložený odkaz, výška a poradie, bez limitu. Nová tabuľka v DB (len pridanie, produkčná DB sa nemaže). Správa na `/admin/<grafy>` s dlaždicou na Rozcestníku, poradie ako pri sponzoroch.
- **Vkladanie:** rovnako ako pri mape. Majiteľ vloží celý embed kód alebo odkaz, server z neho vytiahne len adresu povolenej služby a všetko ostatné zahodí. Pokazený alebo cudzí kód sa odmietne s hláškou. Kontrola domén je spoločná s `parseMapEmbedUrl` alebo podľa jeho vzoru.
- **Povolené služby:** Datawrapper, Flourish, Looker Studio, Google Sheets (publikovaný graf). Ďalšia služba je jeden riadok v zozname domén. Povinné nápisy služieb („Created with Datawrapper“, „Made with Flourish“, znak Looker Studio) sa zobrazia, to neovplyvníme.
- **Vzhľad:** každý graf v glass karte (`.glassCard`) s názvom nad ním, iframe v zaoblenom ráme. Väčšina služieb vkladá biele pozadie, tmavú alebo priehľadnú tému som nepotvrdil, preto tip v administrácii: ak ju služba ponúka, zvoľ ju.
- **Výška:** tri pevné hodnoty na výber: Nízka (300 px), Stredná (400 px, predvolená), Vysoká (600 px).
- **Texty:** stránka môže mať aj texty (zákazník: „určite“). Základ: rich text (`RichTextEditor`) nad grafmi, uložený ako nullable stĺpec v `SiteSetting`, sanitizovaný ako ostatné texty. Pozri otvorené otázky.

## 3. Otvorené otázky

- **Názov stránky a adresa:** zákazník navrhol, že to môže byť „analytika“ alebo „v číslach“. „Štatistiky“ sa nehodí, lebo ten pojem už znamená páry názov a hodnota pri ročníku (Info o ročníku). Moja voľba: **V číslach** (`/v-cislach`). Treba potvrdiť a potom pridať pojem do `GLOSSARY.md`.
- **Rozsah textov:** stačí jeden úvodný text nad všetkými grafmi, alebo má mať text aj každý graf zvlášť (popis pod grafom, prípadne samostatné textové bloky medzi grafmi)? Moja voľba: úvodný text plus krátky voliteľný popis pri grafe.
- **Zoznam v zozname:** ak bude potrebné miešať texty a grafy v ľubovoľnom poradí, zoznam by mal položky dvoch druhov (graf, textový blok). Rozhodnúť až po odpovedi na predchádzajúcu otázku.

## 4. Implementácia (nezačatá)

- `prisma/schema.prisma`: nová tabuľka grafov (viazaná na nič, spoločná pre web), voliteľný stĺpec úvodného textu v `SiteSetting`. `uploadCleanup.ts` má typovaný zoznam tabuliek, takže novú tabuľku treba doplniť, inak neprejde typová kontrola.
- Verejná stránka a admin stránka podľa vzoru `/o-nas`, `/admin/o-nas` a `/admin/sponzori` (poradie).
- Utilita na kontrolu embedov podľa `src/lib/utils/googleMaps.ts`.
- Navbar, Rozcestník, GLOSSARY.

## 5. Akceptačné kritériá

- [ ] Vložiť embed kód z každej povolenej služby: graf sa zobrazí so zvolenou výškou.
- [ ] Vložiť kód z nepovolenej domény, `<script>` alebo `javascript:` odkaz: odmietne sa s hláškou.
- [ ] Na mobile (375 px) graf nepretečie z karty.
- [ ] Zmena poradia a zmazanie grafu sa prejaví na verejnej stránke.
- [ ] Prázdna stránka nezlyhá.

## Comments
