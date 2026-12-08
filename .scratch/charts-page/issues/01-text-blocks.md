# 01 Stránka V číslach s textovými blokmi

Status: ready-for-agent
Type: task
Spec: `../spec.md`

## Cieľ

Funkčná stránka V číslach, kde organizátor pridáva, upravuje, posúva a maže bloky s názvom a textom. Grafy pribudnú v tikete 02, ale tabuľka v DB už má ich stĺpce, aby stačila jedna migrácia.

## Rozsah

- **DB** (`prisma/schema.prisma`): nová tabuľka, napr. `NumbersBlock`:
  - `id`, `order Int @default(0)`,
  - `title String?`, `html String?`,
  - `chartUrl String?`, `chartHeight String @default("medium")` (`low` / `medium` / `high`; používa až tiket 02).
  Len pridanie tabuľky, žiadny existujúci stĺpec sa nemení. Migrácia nesmie resetovať produkčnú DB.
- **Upratovanie obrázkov:** pridať tabuľku do `TABLES` v `src/lib/server/uploadCleanup.ts`, inak by sa zmazali obrázky z textov blokov (a neprejde typová kontrola). Po uložení a zmazaní bloku volať `sweepUnusedUploads` ako pri ostatných textoch.
- **Verejná stránka** `/v-cislach` (podľa vzoru `/o-nas`):
  - nadpis „V číslach“, popis pre vyhľadávače a náhľad pri zdieľaní ako na ostatných stránkach (`src/lib/utils/seo.ts`),
  - bloky v poradí `order`, potom `id`, každý v `.glassCard`, nepovinný názov ako nadpis, text v `prose prose-invert`,
  - bez blokov: text, že grafy pribudnú (nesmie zlyhať).
- **Menu:** položka „V číslach“ v `src/lib/components/organism/Navbar.svelte` hneď za Ročníky, vždy viditeľná.
- **Sitemap:** `/v-cislach` do `STATIC_SITEMAP_PATHS` v `src/lib/utils/seo.ts`.
- **Admin zoznam** `/admin/v-cislach`:
  - bloky s náhľadom: názov, inak začiatok textu bez HTML, inak „Graf bez názvu“,
  - šípky ↑↓ (výmena `order` so susedom v transakcii, rovnako ako `moveSponsor` v `/admin/sponzori`),
  - mazanie cez `ConfirmDeleteButton`, tlačidlo „Upraviť“, tlačidlo „Pridať blok“.
- **Admin úprava** `/admin/v-cislach/[id]` (a prázdny formulár pre nový blok): pole Názov a `RichTextEditor`. Text sa ukladá cez `sanitizeInfoHtml` (`src/lib/server/sanitizeInfoHtml.ts`). Blok bez textu (a zatiaľ bez grafu) sa neuloží, s hláškou „Blok musí mať text alebo graf.“ Nový blok ide na koniec (`max(order) + 1`).
- **Rozcestník** (`src/routes/admin/+page.svelte`): dlaždica „V číslach“.
- **GLOSSARY:** pojmy V číslach, Blok, Graf už sú. Do zoznamu dlaždíc pri pojme Rozcestník doplniť V číslach.

## Akceptačné kritériá

- [ ] Migrácia na kópii produkčnej DB prejde bez straty dát a bez resetu.
- [ ] Prázdna stránka `/v-cislach` ukáže text, že grafy pribudnú, a nezlyhá.
- [ ] Pridať blok s názvom a textom (aj s obrázkom): zobrazí sa na verejnej stránke v karte.
- [ ] Blok bez názvu sa zobrazí bez nadpisu.
- [ ] Uložiť blok bez textu: odmietne sa s hláškou.
- [ ] Šípky ↑↓ a zmazanie sa prejavia na verejnej stránke. Obrázok zo zmazaného bloku po 24 h zmizne z `/uploads`, obrázok z existujúceho bloku zostane.
- [ ] Položka „V číslach“ je v menu za Ročníky (desktop aj mobil) a v `sitemap.xml`.
- [ ] Na mobile (375 px) karta nepretečie.
- [ ] Testy (napr. náhľad bloku v admin zozname, poradie) sú v `tests/`, nie pri kóde.

## Comments
