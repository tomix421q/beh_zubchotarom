# Chart embed codes: real shapes (checked 2026-12-08)

Utility: `src/lib/utils/chartEmbed.ts` (`parseChartEmbedUrl`, `parseChartHeight`, `CHART_HEIGHTS`, `DEFAULT_CHART_HEIGHT`, `ChartHeight`).
Shared check: `src/lib/utils/embed.ts` (`EmbedService`, `isAllowedHost`, `toAllowedEmbedUrl`), used by `mapEmbed.ts` too.

Extraction order: `<iframe ... src>` first, then Flourish `data-src`, then a Flourish public share link, then the whole input as a bare address. `&amp;` is decoded.

## Datawrapper

- Default "Responsive iframe": `<iframe title=".." aria-label=".." id="datawrapper-chart-<id>" src="https://datawrapper.dwcdn.net/<id>/<version>/" scrolling="no" frameborder="0" style="width: 0; min-width: 100% !important; border: none;" height="578" data-external="1"></iframe><script type="text/javascript">!function(){"use strict";window.addEventListener("message",...)}();</script>` (inline script, no src; it only resizes height, we drop it).
- Plain "Iframe": same src, fixed width/height.
- "Script embed" (web component): `<script type="text/javascript" defer src="https://datawrapper.dwcdn.net/<id>/embed.js?v=14" charset="utf-8"></script>` - no iframe; whole code is REJECTED (null). Admin must pick the iframe option. A bare pasted `.../embed.js` URL would pass the host check (path prefix is `/`), so any address ending in `.js` is rejected too.
- Allowed: host `datawrapper.dwcdn.net`, any path. URL without version forwards to the latest.
- Dark mode: `?dark=true` on the iframe URL forces dark; embeds have a transparent background by default. Docs: https://www.datawrapper.de/docs/dark-mode-in-embedded-datawrapper-visualizations (if the iframe shows a solid bg in dark mode, set `color-scheme: dark` on the iframe). Useful for the admin tip / UI ticket.

## Flourish

- Default (script) code: `<div class="flourish-embed flourish-chart" data-src="visualisation/<id>"><script src="https://public.flourish.studio/resources/embed.js"></script><noscript><img src="https://public.flourish.studio/visualisation/<id>/thumbnail" ...></noscript></div>`; some accounts add `<div class="flourish-fallback" data-for="visualisation/<id>">`. Stories use `data-src="story/<id>"` (stories have no iframe option).
- Verified in embed.js source: it frames `embeds_url + data-src + "/embed"` with `embeds_url = "https://flo.uri.sh/"`, and strips any `?...` from data-src. We build `https://flo.uri.sh/(visualisation|story)/<digits>/embed`; non-numeric ids and `template/...` are rejected.
- Iframe code: `<iframe src='https://flo.uri.sh/visualisation/<id>/embed' title='Interactive or visual content' class='flourish-embed-iframe' frameborder='0' scrolling='no' style='width:100%;height:600px;' sandbox='...'></iframe><div ...><a class='flourish-credit' href='https://public.flourish.studio/visualisation/<id>/...'><img alt='Made with Flourish' src='https://public.flourish.studio/resources/made_with_flourish.svg' ...></a></div>` (single quotes). The credit `<img src>` is why we match the src of `<iframe>` specifically, not the first `src=`.
- `public.flourish.studio` is NOT framed (it serves the public page/script, not the embed). Its share link `https://public.flourish.studio/(visualisation|story)/<digits>/` is converted to `https://flo.uri.sh/<kind>/<id>/embed`; any other path there (thumbnail, resources) is rejected.
- Allowed: host `flo.uri.sh`, paths `/visualisation/`, `/story/`. Checked `https://flo.uri.sh/visualisation/15666009/embed` returns 200.

## Looker Studio

- Embed dialog "Embed Code": `<iframe width="600" height="450" src="https://lookerstudio.google.com/embed/reporting/<reportId>/page/<pageId>" frameborder="0" style="border:0" allowfullscreen sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups"></iframe>`. Normal share link (`/reporting/...` without `/embed/`) cannot be embedded -> rejected.
- Google's dev docs example still uses the old host `datastudio.google.com/embed/reporting/...`; `lookerstudio.google.com/embed/...` currently 301-redirects to datastudio. Both hosts allowed.
- Embedding must be enabled in the report (File > Embed report > Enable embedding) and the report shared publicly, otherwise visitors see a sign-in screen.
- Allowed: hosts `lookerstudio.google.com`, `datastudio.google.com`, path `/embed/`.

## Google Sheets (published chart)

- Chart menu > Publish chart > Embed > Interactive: `<iframe width="600" height="371" seamless frameborder="0" scrolling="no" src="https://docs.google.com/spreadsheets/d/e/2PACX-.../pubchart?oid=<n>&amp;format=interactive"></iframe>`. `format=image` gives a static image.
- Allowed: host `docs.google.com`, path `/spreadsheets/d/e/` (only published docs have `/d/e/`; normal `/spreadsheets/d/<id>/edit` is rejected).

## Admin how-to raw material (where to find the code, public?, dark/transparent?)

Confidence: "doc" = confirmed in the service's own docs; "3rd" = only third-party guides; "unverified" = not confirmed, check in the app before writing it into the guide.

### Datawrapper

- Steps (doc): finish the chart in the editor, go to step 4 "Publish" and click the blue **Publish** button. The sharing/embed options appear below. Choose **Responsive iframe** (or **Iframe**) as the embed code type, NOT "Embed with script (recommended)", which is the default and gets rejected. Copy the code. After later edits you have to click **Republish**.
- Public (doc + inference): a published chart is reachable by anyone with its `datawrapper.dwcdn.net` address. There is no private embed. Embedding works on the Free plan ("available on all plans").
- Dark/transparent (doc): embeds have a **transparent background by default**. Dark mode: Visualize step > Layout tab has an automatic dark mode (follows `prefers-color-scheme`, so it would follow the visitor's OS, not our always-dark site). Forced dark: add `?dark=true` to the iframe address (our parser keeps the query string). Recommended tip for the guide: append `?dark=true`.

### Flourish

- Steps (doc): click **Export & publish** (top right) > **Publish to share and embed**. The embed code then appears in the green Export & publish menu. Either the default code (div + script) or the iframe code works. After edits the button turns orange: Export & publish > **Republish**.
- Public (doc): publishing creates a public page of the project. There is also a checkbox that lets anyone duplicate the project and data; untick it if the data should not be copyable. Free accounts can only publish publicly (unverified wording, but Flourish's free plan has no private projects).
- Dark/transparent (doc): in the chart's **Layout** settings, set **Background color** to Off (and background image Off) for a transparent background. A dark look means choosing a dark background color and light text/colors yourself. No documented one-click dark theme.

### Looker Studio

- Steps (doc): edit the report, then **File > Embed report** (or the Embed icon at the top right) > tick **Enable embedding** > keep **Embed Code** selected > **COPY TO CLIPBOARD**. To embed one specific page, open that page first. The normal share link does NOT work. Only the link/code from this dialog is accepted.
- Public (doc): the report must be shared as **Public on the web** or **Anyone with the link can view** (Share button). Otherwise visitors see a Google sign-in prompt instead of the chart. The Looker Studio watermark and full-screen button are always shown.
- Dark/transparent (doc, partial): toolbar **Theme and layout** > Theme tab: pick a theme, or **Customize** to set background/colors. I found no documented built-in dark preset (unverified whether one exists in the theme list). Transparent background: unverified.

### Google Sheets (published chart)

- Steps (doc): open the spreadsheet > click the chart > three-dot menu (top right of the chart) > **Publish chart** > choose **Embed** (not Link) > **Publish** > copy the HTML code. The dialog also offers Interactive vs Image (3rd); choose Interactive.
- Public (inference from Google's "Publish to the web" behaviour): a published chart is visible to anyone with the address, even if the spreadsheet itself stays private. Only the chart is published, not the whole sheet. "Stop publishing" is in the same dialog.
- Dark/transparent (3rd): double-click the chart > chart editor **Customize** > **Chart style** > **Background color: None** (transparent) and **Chart border color: None**. Then set the text/axis colors to light under the same Customize tab (unverified that it reads well on our glass card). One third-party guide says there is no transparent option, so verify in the app.

## Heights

`CHART_HEIGHTS = [{300,'Nízka'},{400,'Stredná'},{600,'Vysoká'}] as const`, `DEFAULT_CHART_HEIGHT = 400`, `parseChartHeight(unknown)` returns one of them or the default (for form values like `'600'`).

## Env note

With `node_modules` symlinked into a worktree, `npm run check` resolves `$app/tsconfig` (in the shared node_modules) with rootDirs pointing to the main repo, giving ~157 false `./$types` errors. Run svelte-check with a temp tsconfig extending `./tsconfig.json` and setting `"rootDirs": [".", "./.svelte-kit/types"]`. Also `svelte-kit sync` in a worktree rewrites the shared `node_modules/$app/types/index.d.ts`.
