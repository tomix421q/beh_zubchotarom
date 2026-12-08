# V číslach (stránka s grafmi)

Status: ready-for-agent

## 1. Cieľ (Goal)

Zákazník je milovník grafov. Chce si ich vytvárať v externej **bezplatnej** službe a do webu ich len vkladať, bez programovania. Grafy majú vlastnú stránku pre celý web, nie sú pri ročníku: ročníky sa aj tak porovnávajú medzi sebou, takže väzba na jeden ročník by bola nejednoznačná. Súčasné štatistiky ročníka (`EditionStat`) sa nemenia.

Pojmy **V číslach**, **Blok** a **Graf** sú v `GLOSSARY.md`.

## 2. Rozhodnutia

- **Stránka:** `/v-cislach`, nadpis a položka v menu „V číslach“, v menu hneď za Ročníky. Je v menu aj v sitemap vždy, aj keď nemá obsah. Prázdna stránka ukáže text, že grafy pribudnú. Názov „Štatistiky“ sa nepoužije (znamená štatistiky ročníka), „Analytika“ tiež nie (plietla by sa s Návštevnosťou v admine).
- **Bloky:** stránka je zoznam blokov v poradí z adminu, bez limitu. Jeden druh položky, nie dva: blok má
  - nepovinný **názov** (nadpis karty),
  - nepovinný **text** z `RichTextEditor` (nadpisy, obrázky, farby, tabuľky ako všade inde), zobrazený nad grafom,
  - nepovinný **graf** s výškou.
  Blok musí mať aspoň text alebo graf, inak sa neuloží. Blok len s textom slúži ako úvod alebo predel medzi grafmi, takže texty a grafy sa dajú ľubovoľne striedať.
- **Vzhľad:** každý blok vo vlastnej `.glassCard`, text v `prose prose-invert`, iframe grafu v zaoblenom ráme na celú šírku karty. Graf bez názvu má `title="Graf"` pre čítačky obrazovky.
- **Výška grafu:** tri pevné hodnoty: Nízka (300 px), Stredná (400 px, predvolená), Vysoká (600 px).
- **Vkladanie grafu:** ako pri mape (`src/lib/utils/mapEmbed.ts`, `parseMapEmbedUrl`). Majiteľ vloží celý embed kód alebo odkaz, server z neho vytiahne len adresu povolenej služby a všetko ostatné zahodí (aj `<script>`, napr. ten, ktorý Datawrapper pridáva za iframe na dopočítanie výšky; výšku určujú naše tri hodnoty). Flourish dáva ako predvolený kód `<div class="flourish-embed" data-src="visualisation/<id>">` so skriptom, z `data-src` sa poskladá `https://flo.uri.sh/visualisation/<id>/embed`. Odmietne sa s hláškou len kód, v ktorom nie je adresa povolenej služby (cudzia doména, `javascript:`, `http:`).
- **Povolené služby:** Datawrapper, Flourish, Looker Studio, Google Sheets (publikovaný graf). Ďalšia služba je jeden záznam v zozname služieb. Povinné nápisy služieb („Created with Datawrapper“, „Made with Flourish“, znak Looker Studio) sa zobrazia, to neovplyvníme. Väčšina služieb vkladá biele pozadie, tmavú alebo priehľadnú tému nemáme overenú, preto tip v administrácii: ak ju služba ponúka, zvoľ ju.
- **Admin:**
  - `/admin/v-cislach`: zoznam blokov s náhľadom (názov, inak začiatok textu, inak „Graf bez názvu“), šípky ↑↓ ako pri sponzoroch, mazanie cez `ConfirmDeleteButton`, tlačidlo „Upraviť“.
  - `/admin/v-cislach/[id]`: úprava jedného bloku (podobne ako ročník). Tlačidlo „Pridať blok“ otvorí prázdny formulár.
  - Dlaždica „V číslach“ na Rozcestníku.
- **DB:** jedna nová tabuľka blokov, viazaná na nič (spoločná pre web). Žiadny existujúci stĺpec sa nemení, produkčná DB sa nemaže. `SiteSetting` sa nemení (úvod stránky je prvý blok). Záloha (`/admin/zaloha`) robí `VACUUM INTO` celej DB, takže netreba nič meniť.

## 3. Tikety

- `issues/01-text-blocks.md`: stránka V číslach s blokmi zatiaľ len s textom (DB, verejná stránka, menu, sitemap, admin).
- `issues/02-chart-embeds.md`: vkladanie grafov do blokov (kontrola kódu, výška, zobrazenie). Stavia na 01.

## Comments

- 2026-12-08: rozhodnutia doladené v grillingu (názov, bloky namiesto dvoch druhov položiek, správanie pri `<script>`, úprava na samostatnej stránke).
