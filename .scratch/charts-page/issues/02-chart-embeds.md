# 02 Vkladanie grafov do blokov

Status: resolved
Type: task
Spec: `../spec.md`
Blocked by: 01

## Cieľ

Organizátor vloží do bloku embed kód alebo odkaz grafu z externej služby a vyberie výšku. Graf sa zobrazí v karte pod textom bloku.

## Rozsah

- **Kontrola kódu grafu:** nová utilita podľa vzoru `src/lib/utils/mapEmbed.ts` (`parseMapEmbedUrl`). Spoločná kontrola hostiteľa a cesty (`EmbedService`, `isAllowedHost`) sa vytiahne tak, aby ju používali mapy aj grafy, správanie máp sa nezmení.
  - Vstup: celý embed kód alebo holá adresa. Z kódu sa vezme `src="..."` z iframe. Pri Flourish sa z `data-src="visualisation/<id>"` (príp. `story/<id>`) poskladá `https://flo.uri.sh/visualisation/<id>/embed`.
  - Všetko ostatné (`<script>`, štýly, atribúty) sa zahodí, uloží sa len adresa.
  - Odmietne sa (`null`) všetko, kde nie je `https:` adresa povolenej služby.
  - Povolené služby (hostitelia a cesty overiť na skutočných embed kódoch pri implementácii):
    - Datawrapper: `datawrapper.dwcdn.net`,
    - Flourish: `flo.uri.sh` (`/visualisation/`, `/story/`),
    - Looker Studio: `lookerstudio.google.com` (`/embed/`),
    - Google Sheets: `docs.google.com` (`/spreadsheets/d/e/` publikovaný graf).
  - Ďalšia služba je jeden záznam v zozname.
- **Admin úprava bloku** (`/admin/v-cislach/[id]`): pole „Kód alebo odkaz grafu“ a výber výšky Nízka (300 px), Stredná (400 px, predvolená), Vysoká (600 px). Tip pod poľom: ak služba ponúka tmavú alebo priehľadnú tému, zvoľ ju. Pokazený alebo cudzí kód sa odmietne s hláškou a formulár si zachová zadané hodnoty. Prázdne pole graf z bloku odstráni.
- **Pravidlo bloku:** blok musí mať text alebo graf (rozšíriť kontrolu z 01).
- **Verejná stránka:** iframe pod textom bloku, na celú šírku karty, v zaoblenom ráme, s pevnou výškou podľa voľby, `loading="lazy"`, `title` = názov bloku, inak „Graf“.
- **Admin zoznam:** náhľad bloku bez názvu a textu = „Graf bez názvu“ (už z 01), prípadne značka, že blok má graf.
- **Návod na pridanie grafu (admin):** pri poli grafu v `/admin/v-cislach/[id]` rozbaľovací návod „Ako pridať graf“ (natívny `<details>`/`<summary>`, funguje na mobile aj klávesnicou, žiadny nový zdieľaný komponent). Obsah:
  - krátky postup: vytvor graf v službe → zverejni (Publish) → skopíruj embed kód alebo odkaz → vlož sem → vyber výšku → ulož,
  - pre každú povolenú službu (Datawrapper, Flourish, Looker Studio, Google Sheets) 1–3 kroky, kde v jej rozhraní nájsť embed kód / odkaz (overiť podľa skutočného rozhrania, poznámky v `chart-embeds-notes.md` od agenta utility), s odkazom na službu (`target="_blank" rel="noopener"`),
  - tip na tmavú/priehľadnú tému a upozornenie, že graf musí byť verejný (inak sa návštevníkom nezobrazí).
  - Na admin zozname `/admin/v-cislach` jedna veta s odkazom na návod (napr. „Grafy sa tvoria v bezplatných službách, návod nájdeš pri úprave bloku“).
  - Texty krátke, po slovensky, štýl `prose prose-invert` alebo `text-foreground/80`.

## Akceptačné kritériá

- [ ] Vložiť embed kód z každej povolenej služby (Datawrapper s `<script>` za iframe, Flourish `div` so `data-src`, Looker Studio, Google Sheets) aj holú adresu: graf sa zobrazí so zvolenou výškou.
- [ ] Kód z nepovolenej domény, `javascript:` alebo `http:` adresa: odmietne sa s hláškou.
- [ ] Žiadny `<script>` z vloženého kódu sa nedostane do HTML stránky.
- [ ] Blok len s grafom (bez názvu a textu) sa uloží a zobrazí.
- [ ] Mapy na Trasy a Kontakt fungujú ako predtým (existujúce testy `mapEmbed` prejdú).
- [ ] Na mobile (375 px) graf nepretečie z karty.
- [ ] Testy utility (každá služba, Flourish `data-src`, Datawrapper so skriptom, odmietnutia) sú v `tests/utils/` vedľa `mapEmbed.test.ts` a importujú cez alias `#lib/...`.
- [ ] Pri poli grafu je rozbaľovací návod „Ako pridať graf“ s krokmi pre každú povolenú službu; na mobile (375 px) nepretečie.

## Comments

- 2026-12-08: majiteľ chce v admine návod na pridávanie grafov. Namiesto tooltipu (v projekte nie je komponent, na mobile sa zle číta dlhší postup) rozbaľovací `<details>` pri poli grafu.
