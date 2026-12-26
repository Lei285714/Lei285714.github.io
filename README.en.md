[中文](README.md) | English

# Personal Site · A Metro Map

A personal blog and college application portfolio. The whole site is one metro plane: home stops at the central station, and when you click a line the camera moves along it, tilts slightly, shifts right, and straightens out, landing on the top strip while the content fills the page.

- No rounded corners, large right-angled color blocks
- Three switches: **中文 / English** · **Light / Dark** · **Modern / Retro**
- Fully static, no dependencies, no build; double-click `index.html` to view
- **Line count, station count, interchanges, and which stops the Express serves are all derived, never hardcoded**

---

## Contents

1. [Quick start](#quick-start)
2. [The shape of the world](#the-shape-of-the-world)
3. [What is computed](#what-is-computed)
4. [Adding content: start here](#adding-content-start-here) ← most common
5. [Block reference](#block-reference)
6. [Feature layout](#feature-layout)
7. [Images](#images)
8. [split: side-by-side columns](#split-side-by-side-columns)
9. [steps: process track](#steps-process-track)
10. [Blog: body text ignores the UI language](#blog-body-text-ignores-the-ui-language)
11. [Tags](#tags)
12. [Bilingual and wording conventions](#bilingual-and-wording-conventions)
13. [Portfolio cover](#portfolio-cover)
14. [Retro (1995)](#retro-1995)
15. [All tunable parameters](#all-tunable-parameters)
16. [Keyboard and mouse](#keyboard-and-mouse)
17. [Deploying to GitHub Pages](#deploying-to-github-pages)
18. [Known trade-offs](#known-trade-offs)

---

## Quick start

Double-click `index.html`. No server and no `npm install` needed.

Everything loads through plain `<script>` tags rather than `fetch`, so it also runs under `file://`.

```
index.html                Shell. Add one <script> line here for each project
assets/
  css/  tokens.css        ← palette, typography, spacing, strip height
        app.css           Modern styles
        retro.css         Retro (1995)
  js/   core.js           Registry, i18n, geometry derivation, tag index
        blocks.js         Content block renderer
        map.js            Plane rendering + camera
        minimap.js        Square minimap
        app.js            Routing, switches, keyboard, Retro
content/
  _config.js              ← the only layout file
  home.js                 The home card
  info/                   About / Blog / Contact
  projects/               Corridor projects, one file each
media/  images/ video/    ← your images and videos. One directory per project
```

**In day-to-day work, only touch `content/` and `media/`.**

---

## The shape of the world

Home: the Academic line shoots **straight up** off-screen from Central, the Life line goes **straight down**, the Portfolio Express goes **straight right**, and three info spurs branch out 45° to the left. The home camera is locked and never shows a corner.

```
              ↑ Academic
About ●──┐    │
Journal ●────● Central ══════════▶ Portfolio Express
Contact ●─┘   │
              ↓ Life
```

### Corridors: each line has its own section

The strip at the top is **not a zoomed-in piece of the home map**; it is each line's own corridor.

In the Academic corridor, Express and Life are **companion tracks drawn alongside** — they do not connect back to Central; they run in parallel within this section and only show markers at stations where that line also stops:

```
   ────●────◇────●────●────◇────●───   Academic (solid, main line)
             ┆              ┆
     ╱┄┄┄┄┄┄◇┄┄┄┄┄┄┄┄┄┄┄┄┄┄◇┄┄┄┄┄┄┄   Express (dashed, marks shared stops only)
    ╱        ┆              ┆
   ╱  ╱┄┄┄┄┄◇┄┄┄┄┄┄┄┄┄┄┄┄┄┄◇┄┄┄┄┄┄┄   Life (dashed, marks shared stops only)
      ╱
```

Companion tracks do not start as horizontal lines out of nowhere; they **approach at 45° from the other side of the main line** and then flatten out. In the Academic corridor they rise from below, in the Life corridor they descend from above, and in the Express corridor one comes from above and one from below toward the center. They flatten just a little to the left of the first station.

The diagonal drop is much taller than the strip viewport, so its lower end is always clipped by the top and bottom edges: **you never see where that line "begins."** The main corridor corner is at x=0, while the scrollable range stops far to the right of the corner, so the strip only ever shows clean parallel lines.

### The Portfolio Express

Inspired by Japanese through-service and express trains: one train runs across multiple lines and stops only at selected stations. Here it links selected projects from the Academic and Life lines as the portfolio's main route. An admissions reader can ride just this one line.

Which stops it serves is determined entirely by `on` in `corridor.order`.

### Branch lines

Some series do not suit one dedicated stop on the parent line. A `kind: 'branch'` line starts from an existing stop on its parent line and uses `shape` to define a polyline relative to that stop. The SAIR Competition line is a vertical line heading upward:

```
                 ●  LKC
                 │
                 ●  MAC
                 │
                 ●  MDC
──●────●────◆────●────●──  Academic
           SAIR Competition (parent stop, interchange diamond)
```

- `shape` holds polyline vertices relative to the parent stop. It can go vertical, horizontal, diagonal, or turn at will; the configuration decides.
- The parent stop (`at`) belongs to both the parent line and the branch, so it is automatically drawn as an interchange diamond. A branch does not share `corridor.order`; its stops are placed evenly along the polyline by its own `order`, or at explicit distances with `stopAt`.
- A branch line does not appear in the top bar or number keys. When focused on a branch stop or its parent stop, the top bar collapses and the freed height joins the map strip; the minimap on the left grows into the same square. Other stops on the parent line stay in the strip and remain clickable. The branch keeps extending upward off-screen, and the wheel or dragging scrolls it vertically.
- Resizing the window keeps the current camera position in branch view, so repeated resizing does not accumulate drift. At the narrow breakpoint the minimap and strip still expand together through the same height formula.

### Camera

Clicking Academic: **travel up the vertical stem → tilt slightly right near the corner → move right along the corridor** (the companion tracks slide into the tilted view here) **→ straighten out and settle**. Life mirrors it. Express is straight: the camera just pushes right while Academic and Life slide in parallel from above and below.

Branch lines do not use `journey` waypoints: they enter branch view at the zoom set by `viewSpan`, with the parent stop at the lower edge of the strip and the branch extending upward. When entering a branch from its parent stop or another stop, the top bar collapse, strip expansion, minimap growth, and camera move share one timeline and easing; leaving reverses the same path.

---

## What is computed

Change `corridor.order` in `content/_config.js` and all of the following recompute automatically:

| Derived value | Based on |
|---|---|
| Each project's x coordinate | its position in `order` × `step` + `startX` |
| Each line's stop list | `on` of each entry in `order`; branch lines use their own `order` |
| Whether a branch parent is an interchange | the branch's `parent` / `at` is derived into `linesOf` |
| Branch stop positions and framing box | parent stop position + `shape` polyline; stops follow `order` / `stopAt` |
| Which stops are interchanges | attached to two or more rail lines at once (`on` in the main corridor or `parent` / `at` in a branch) |
| Which stops Express serves | whether `on` contains `express` |
| Track height for each line | that line's `row` × `rise` |
| Row heights inside a corridor | row order follows `row`, spacing is `rowGap` |
| Side-by-side positions of vertical stems | automatically offset by `stemGap` so they do not overlap |
| Strip framing center | midpoint of all rows, works with asymmetric row numbers |
| Turn-flat point and diagonal start of companion tracks | `startX − companionGap`, `approach` |
| Scrollable range (keeps corners off-screen) | diagonal start − `railPad` to the end of the track |
| Station codes (A1, X3, L2…) | line `code` + position on that line |
| Which stations use feature layout | whether their line has `featureLayout` |
| Camera waypoints | "segment index + position within segment"; they stay on the line when geometry changes |
| Minimap schematic | counted rows, stops, interchanges, spur lines, and branches |
| Tag index | scans project `tags` and post `tags` |
| Top-bar line buttons, keys 1–9, Retro index | derived line list; branch lines only enter the Retro index, not the top bar or number keys |

**Verification**: I also built a completely different network with 4 corridor lines (`row` = −1, 0, 1, 2) + 2 spur lines + 20 projects + 8 interchange stops + different station spacing and gaps, and wrote **not a single paragraph of body text**. It ran with every stop on its track, all corridor corners right-angled, camera waypoints staying on the lines, the Retro index automatically becoming 4 categories, the top bar automatically becoming 7 buttons, and the minimap rearranging itself.

---

## Adding content: start here

### Add a corridor project

**Step 1**: add one row to `corridor.order` in `content/_config.js`:

```js
{ id: 'p12', on: ['academic'] },                       // Academic only
{ id: 'p13', on: ['academic', 'life'] },               // interchange (automatic diamond)
{ id: 'p14', on: ['academic', 'express'] },            // Express also stops
{ id: 'p15', on: ['academic', 'life', 'express'] },    // all three lines stop
```

**Step 2**: create `content/projects/p12.js`:

```js
defineStation({
  id: 'p12',
  mapLabel: { zh: '短名', en: 'Short' },      // shown on the map; 2–5 characters is best
  title:    { zh: '项目全名', en: 'Full Title' },
  subtitle: { zh: '一句话说明', en: 'One line' },
  date:     '2025 – 2026',
  tags:     [{ zh: '开源', en: 'Open source' }, 'CSS'],
  blocks:   [ /* see the block reference below */ ]
});
```

**Step 3**: add one line to `index.html`:

```html
<script src="content/projects/p12.js"></script>
```

Order does not matter; any position in the `content/` section works.

### Three rules

1. **Every field is optional.** Omit `date` and no date appears; no empty slot is left. You can even skip the file entirely: the map shows the id such as `p12` and the page says "Content coming soon." as a reminder that it is still empty.
2. **Write text as `{ zh: '…', en: '…' }`.** One language is enough; missing English falls back to Chinese. When both languages are identical, such as `'MIT'` or `'2025'`, write a plain string.
3. **The order of the `blocks` array is the page order.** Reordering, adding, or removing blocks never requires touching CSS.

### Other common operations

| Want to | How |
|---|---|
| Turn a stop into an interchange | Add another line id to its `on` |
| Make Express stop at a station | Add `'express'` to its `on` |
| Reorder stops in the corridor | Move the entry within `order`; coordinates recompute |
| Delete a station | Remove its row from `order`; keeping the file and `<script>` is harmless |
| Change the short name on the map | Change `mapLabel`; without it, `title` is used |
| Station names crowd together | Increase `corridor.step` |
| Preview shapes before writing content | Add only to `order`, or put a placeholder in `fallbackLabels` |

### Add a new line

```js
// 1) Add a line in lines. row decides its row in the corridor (-2, -1, 0, 1, 2…)
gallery: {
  kind: 'corridor', row: 2,
  label: { zh: '影像线', en: 'Gallery' },
  retroLabel: { zh: '影像', en: 'Gallery' },   // name in Retro, without "line"
  desc:  { zh: '一句话', en: 'One line' },
  color: '#3E7A44',            // write a color directly; no need to add a token in tokens.css
  code: 'G', arrow: '↓',
  nameAt: [92, 560, 'start'],  // position of the line name on home
  labelSide: 'top',            // station labels above or below
  viewSpan: 520,               // world height the strip must fit (warns in console if too small)
  journey: [ /* copy from Life */ ]
}

// 2) Assign stops in order
{ id: 'p20', on: ['gallery'] },
```

Vertical stems automatically offset from lines heading the same direction, so they never overlap. The Retro index, top-bar buttons, minimap, and keyboard shortcuts all gain an entry automatically.

### Add an info spur

Spur lines are short lines with hand-written coordinates; they are too short to need derivation. Copy the `blog` entry and change `paths`, `positions`, and `stops`.

### Add a branch line

A series branch, such as several competitions from one foundation, needs no new main axis: keep one representative stop on the parent line and move the remaining stops onto the branch.

```js
// 1) Keep one parent stop in the main corridor.order
{ id: 'sair', on: ['academic'] },

// 2) Add a branch line under lines
sair: {
  kind: 'branch',
  parent: 'academic', at: 'sair',    // branches from the sair stop on academic
  shape: [[0, 0], [0, -1000]],        // vertices relative to the parent stop: extend up off-screen
  stopAt: [150, 300, 450],            // distance of each stop along the polyline; spacing is free
  label: ..., retroLabel: ..., desc: ...,
  color: 'var(--c-sair)', code: 'S',
  order: ['mdc', 'modular', 'lkc'],   // order along the polyline
  viewSpan: 320,                      // zoom: larger value packs stops more densely
  labelSide: 'right'                  // labels to the right; left / top / bottom also work
}
```

- `shape` coordinates are in world units and accept any polyline: `[[0,0],[0,-160],[220,-160]]` goes up then turns right, `[[0,0],[220,-220]]` is diagonal. The default is `[[0,0],[0,-320]]`.
- Stops are evenly distributed along the whole polyline by default. For exact control write `stopAt: [150, 300, 450]`, where each value is distance along the polyline. Spacing can be large; there is no need to see every stop at once, since branch view supports wheel and drag scrolling.
- `labelSide` controls which side of a stop its label sits on and supports `'right'`, `'left'`, `'top'`, and `'bottom'`. Branch stops reuse diamond markers and hover styling.
- Branch stop positions and the framing box are derived entirely from `shape` and `stopAt`, with no coordinates to write. The parent stop automatically becomes an interchange diamond and stays visible in branch view together with the other stops on the parent line, so you can click straight back.
- Branch lines do not appear in the top bar or number keys. Entering a branch stop or its parent stop automatically collapses the top bar and raises the strip; the minimap on the left grows with it. Leaving reverses the motion. On touch screens, tap within 24px of the top edge to reveal the top bar; tap elsewhere to collapse it.
- Stops on a branch use ordinary content files and `<script>` tags in `index.html`, but do not belong in `corridor.order`.

---

## Block reference

| type | Purpose | Fields |
|---|---|---|
| `heading` | Subheading, automatically added to the on-page index on the left | `text`, `level` (2 or 3) |
| `text` | Body text | `text`: string / array / blank-line-separated paragraphs |
| `quote` | Quote | `text`, `cite`, `size: 'lg'` |
| `list` | List | `items[]`, `ordered` |
| `image` | Single image | see [Images](#images) |
| `gallery` | Image group | `images: [{ src, alt, caption, span }]`, `cols`, `layout: 'wide'` |
| `split` | Side-by-side column container | `cols[]`, `ratio[]`, `gap`, `align` |
| `steps` | Process track, a short vertical line with one stop per step | `items[]`, `color`, `cols[]` |
| `video` | Video | `youtube` / `bilibili` / `video` (with `poster`) / `url`, `loop`, `ratio`, `caption` |
| `timeline` | Award timeline tree | `items: [{ year, date, title, desc, badge, url }]`, `color`, `asc` |
| `meta` | Key-value table | `items: [{ k, v }]` |
| `links` | Link list | `items: [{ label, url, note }]` |
| `posts` | Blog posts | see the next section |
| `drawio` | .drawio diagram preview, read-only | see below |
| `embed` | Arbitrary iframe | `url` |
| `divider` / `spacer` | Separator | `size` |
| `hero` / `jump` / `legend` | Home card only | see below |

Body text accepts a small set of inline tags: `<strong>` `<em>` `<code>` `<br>` `<sup>` `<sub>` `<a href="…">`.

---

## Feature layout

**Stations on the Express automatically use this layout.** There is nothing to declare in the station file: the line sets `featureLayout: true`, and stations on that line use it. Which stops Express serves therefore remains the single source of truth; add `'express'` to `on` and that station switches layout automatically.

Ordinary stations stay as they are, with one `max-width` controlling both body text and images. That number is too wide for prose and too narrow for images. Ordinary project pages do not care, but in a portfolio the image is the subject, so it matters. **The only thing feature layout does is split that one number into two**: body text is narrowed to `--measure` and images open up to the full column or bleed past it.

Override a single station by writing `layout` in its content file:

```js
defineStation({ id: 'p07', layout: 'feature', ... })   // force on
defineStation({ id: 'p08', layout: 'plain',   ... })   // force off
```

**Layout belongs to the station, not the line.** Rendering never looks at which line you came from, so the same station entered from Academic or from Express looks identical.

### Three width tiers

Any block can set `width`, meaningful only on direct children of `page__main` and only in feature layout:

| Value | Effect |
|---|---|
| omitted | Text-like blocks stay at `--measure`; image-like blocks fill the main column |
| `'wide'` | Forces the block out of `--measure` and fills the main column |
| `'bleed'` | Also extends left into the gutter and right into the page padding |

Bleed width is computed from `--side-w`, `--page-gap`, and `--page-pad`; changing column widths never requires touching a block. On mobile those three variables collapse to zero and the formula degrades to full-screen bleed automatically.

`bleed` does not slide under the left sidebar. The sidebar is sticky, and an image passing underneath it would fight with it.

---

## Images

`image` is a single image, `gallery` is a group, and each step in `steps` can hold one too. All three share the same fields; values on `gallery` / `steps` apply to the whole group and per-item values override them:

| Field | Effect |
|---|---|
| `src` `alt` `caption` | The usual three |
| `ratio` | `'16/9'` `'4/3'` `'1/1'`. Omit to use the image's natural aspect ratio |
| `fit` | Used with `ratio`. `'cover'` crops to fill (default), `'contain'` fits the whole image |
| `focus` | Crop focal point, such as `'top'` or `'50% 30%'` |
| `maxh` | Height cap in pixels. **Use it for portrait images inside very wide columns**, which would otherwise become extremely tall. The frame shrinks and centers with the image, avoiding color bands on both sides |
| `pad` `bg` | Inner padding and background color around the image. **Always use for UI screenshots**; they look much better than touching the border |
| `frame` | `false` removes the 2px black border |
| `span` | Number of columns to occupy inside `gallery` |
| `width` | One of the three width tiers, see the previous section |

> **Flatten diagrams and schematics onto a white background before using them.** Do not fake a sheet of white paper on the page with `frame: false` + `pad` + `bg`. If the image already has a white background, it stays white in dark mode under the same rule as the `drawio` block; adding another layer on the page just leaves an extra white rim beside neighboring photos, looking like a missed edit.
>
> `pad` + `bg` is for two cases: adding padding while using `fit: 'contain'`, where the padding should match the image's own background, and screenshots whose content reaches the edge and needs breathing room.

**Aligning images of mixed orientations in a group**: put `ratio` on the group with `fit: 'contain'` and a `bg`; every card becomes the same height and none gets cropped. To fill completely, set `fit: 'cover'` per image instead.

### Gallery layout

Without `cols`, layout adapts to the item count:

| Count | Layout |
|---|---|
| 1 | Full width |
| 2 | Two equal halves |
| 3 | First image full width + two halves below |
| 4 | 2 × 2 |
| 5 or more | Three columns |

Set `cols: n` for explicit control, and add `span: 2` on an image to span two columns. `layout: 'wide'` forces every image to full width.

### When media has not been added yet

**Missing images never show a broken icon**: when a referenced image or video does not exist, the page shows a dashed frame with the missing filename (`catchMissingMedia` in `assets/js/app.js`).

### Video

The `video` block and video cells in `steps` share one player:

| Field | Effect |
|---|---|
| `youtube` `bilibili` | External platform; give only the ID or BV number |
| `video` | Local file path |
| `poster` | Poster frame |
| `loop` | Silent auto-loop, used like an animated illustration; no controls shown |
| `ratio` | Aspect ratio, defaults to 16/9 |

> For long or narrated videos, upload to a platform and embed with `youtube` / `bilibili` rather than committing the file. Local videos embedded in pages should be short, muted, and language-independent: their job is to prove "this thing moves," not to replace an explanation.
>
> Under "reduce motion," `loop` automatically falls back to a normal player with controls instead of forcing playback.

---

## split: side-by-side columns

Each column is itself a blocks array, so columns can nest up to 6 levels deep.

```js
{ type: 'split', cols: [ [ /* blocks */ ], [ /* blocks */ ] ] }        // equal halves

{ type: 'split', ratio: [7, 5], gap: 32, align: 'center',
  cols: [ [ /* blocks */ ], [ /* blocks */ ] ] }                       // 7:5

{ type: 'split', cols: [                                               // right column sticks while scrolling
    [ { type: 'image', src: '…' }, { type: 'image', src: '…' } ],
    { w: 5, stick: true, blocks: [ { type: 'text', text: '…' } ] }
] }
```

`align` is `'start'` (default) / `'center'` / `'end'`. Below 900px it collapses to a single column in source order, and `stick` turns off.

Text inside a column is sized by the column width and is not narrowed a second time by `--measure`.

---

## steps: process track

A short vertical line with one stop per step. Use it in a portfolio to explain "how this was made, step by step." `timeline` is an award tree grouped by year; they are different things.

```js
{ type: 'steps',
  color: 'var(--c-express)',
  cols: [1.25, 1],                          // image : text width ratio
  ratio: '3/2', fit: 'contain', bg: 'var(--c-bg-2)',   // every card gets the same height
  items: [
    { src: '…', label: { zh: '第一步' }, text: { zh: '一句话' } },
    { src: '…', label: { zh: '卡住了' }, text: { zh: '…' }, turn: true },
    { src: '…', label: { zh: '换了个做法' }, text: { zh: '…' } }
  ] }
```

A step with `turn: true` is drawn as a **diamond**, the same language as interchange stops on the map, marking the real turn in the process. Numbers are generated automatically; set `num` to override. A step with no `src` becomes text-only and automatically switches to one column.

**When the evidence for a step is a recording rather than a photo**, replace `src` with `video` (or `youtube` / `bilibili`); that cell becomes a player using the same `ratio` as the group:

```js
{ turn: true, video: 'media/video/stuck.mp4',
  label: { zh: '卡住了' }, text: { zh: '…' } }
```

That keeps the image and text for each step tied together. Starting a separate video block below breaks the reader's ability to tell which step had which problem.

Stop squares and track positions are computed from `--stp-size` (square side) and `--stp-bw` (border and track thickness); change one and both follow. Each track is drawn to the center of the next square, so the last one ends cleanly without overshooting.

> The global `* { box-sizing: border-box }` **does not cover `::before` / `::after`**. Pseudo-elements default to content-box, so borders add 2×`--stp-bw` to the square. The process track explicitly declares `border-box`; remember this when writing new pseudo-elements.

---

### .drawio diagrams (read-only)

```js
{ type: 'drawio',
  poster: 'media/images/architecture.svg',      // what the page shows
  src: 'media/diagrams/architecture.drawio',    // source file: download + "Open in draw.io"
  caption: { zh: '图注', en: 'Caption' } }
```

The page shows **`poster`** directly, an image exported from draw.io via "File → Export as → SVG." It is crisp, works offline, works in Retro, and depends on no external service.

Two links appear automatically beside the caption:

- **Open in draw.io**: opens in the official read-only viewer in a new tab, with zoom and layer controls. The diagram XML travels in the URL fragment, so **your site does not need to be publicly accessible**.
- **.drawio**: downloads the source file directly.

There are two ways to supply the XML:

| Method | When it works |
|---|---|
| `src: '…drawio'` | On a server / GitHub Pages. Browsers cannot read local files under `file://` |
| `xml: '<mxfile>…</mxfile>'` | Everywhere, including double-clicking the local file |

When XML cannot be read, "Open in draw.io" does not appear and the `poster` displays normally, so the page never goes blank. Only when both are missing does the page show an explanatory message.

#### Embedding directly in the page

Add `live: true` (and optionally `height`):

```js
{ type: 'drawio', src: '…', poster: '…', live: true, height: 460 }
```

**Note**: the official viewer starts zoomed far out inside a small frame and needs manual zooming in. That is why it is not the default; use the embedded version only when you really need in-page interaction. Otherwise the exported SVG is prettier and more reliable. A failed or timed-out load (8 seconds) falls back to `poster`, and loading is deferred until the diagram scrolls into view.

`drawio.enabled: false` disables the whole system; diagrams then behave like ordinary images.

### Three blocks for the home card

```js
{ type: 'hero', kicker: 'Eyebrow', name: 'Big title', text: 'One or two sentences' }

{ type: 'jump', label: 'Ride Express through the portfolio', to: 'express' }    // → #/express (cover)
{ type: 'jump', label: 'See this project', to: 'academic', at: 'himcm' }         // → #/academic/himcm
{ type: 'jump', label: 'See this project', to: 'himcm' }                        // station id also works; line is found automatically
{ type: 'jump', label: 'All CSS posts', tag: 'CSS' }                            // → #/tags/css
{ type: 'jump', label: 'My GitHub', url: 'https://github.com/' }

{ type: 'legend' }   // lists all lines automatically; adding a line needs no edit here
```

If `to` is wrong, neither a line nor a station, the console warns you.

### A complete project page example

```js
blocks: [
  { type: 'meta', items: [
    { k: { zh: '角色', en: 'Role' }, v: { zh: '独立完成', en: 'Solo' } },
    { k: { zh: '工具', en: 'Tools' }, v: 'CSS · JavaScript' } ] },

  { type: 'heading', text: { zh: '问题', en: 'The question' } },
  { type: 'text', text: { zh: '为什么值得做。', en: 'Why it matters.' } },

  { type: 'gallery', images: [
    { src: 'media/images/a.jpg', caption: { zh: '图 1', en: 'Fig. 1' } },
    { src: 'media/images/b.jpg' } ] },

  { type: 'video', youtube: 'VIDEO_ID', caption: { zh: '演示', en: 'Demo' } },

  { type: 'timeline', items: [
    { year: '2026', date: { zh: '3月', en: 'Mar' },
      title: { zh: '发布', en: 'Released' }, badge: 'v1.0' } ] },

  { type: 'links', items: [
    { label: { zh: '仓库', en: 'Repository' }, url: 'https://github.com/', note: 'GitHub' } ] }
]
```

`content/projects/himcm.js`, or any other fully written project, uses most blocks and can be copied as a template.

---

## Blog: body text ignores the UI language

Some posts are written in Chinese and some in English; switching to English should not "translate" them. So **post titles, summaries, and bodies are plain strings** that display exactly as written:

```js
{ type: 'posts', items: [
  { date: '2026-07-18', lang: 'zh',
    title:   '把网站做成一张地铁图',
    summary: '为什么导航值得被当成一个空间问题。',
    tags: [{ zh: '设计', en: 'Design' }, { zh: '前端', en: 'Front-end' }],
    blocks: [ { type: 'text', text: '正文…' } ] },

  { date: '2026-06-02', lang: 'en',
    title:   'A CSS specificity bug that hid for a very long time',
    summary: 'A bare selector lost to a built-in rule.',
    tags: ['CSS', { zh: '前端', en: 'Front-end' }],
    blocks: [ { type: 'text', text: 'Body…' } ] }
] }
```

`lang` states the language a post is written in. When the UI language differs, a language badge (`中文` / `EN`) appears beside the post while the body stays unchanged.

Only fixed copy such as the site title or subtitle uses `{ zh, en }` objects; those are part of the interface and should follow the switch. Post `tags` are a deliberate exception: they also use `{ zh, en }` pairs so they group with project tags. A plain string like `'前端'` would become a separate tag from the project's `Front-end`.

Each post has its own address: `#/blog/blog/1`, where the final number is its index in `items`.

---

## Tags

There is a **# Tags** entry at the right of the top bar. Tags need no registry anywhere: project `tags` and post `tags` are scanned at startup to build the index automatically:

- `#/tags` lists all tags sorted by count
- `#/tags/<tag>` lists everything under that tag, **projects and posts mixed together**
- Tags on project pages and posts are clickable
- Clicking a post in a tag page returns to the blog and expands that post automatically

Syntax:

```js
tags: ['CSS', { zh: '开源', en: 'Open source' }]
```

Plain strings and `{ zh, en }` pairs both work. Grouping uses the English name when present, otherwise Chinese, so the same tag is one tag in either language. **Always write Chinese and English as a pair**, or the two languages will each count a separate tag. Post tags follow the same rule: to merge with a project tag, use `{ zh, en }` with the same `en` value as the project tag, as the blog's Design and Front-end tags already share with Express projects.

---

## Bilingual and wording conventions

Hard rules for English across the site; read these before editing content. Collaboration conventions live outside the repo in `../AGENTS.md`.

- **American spelling**: color / neighborhood / gray / practice / counseling / percent; "meter", not "metre"
- **Grade names**: 高一/高二/高三 → Grade 10/11/12; 初一/初二/初三 → Grade 7/8/9; never "first year of high school" and the like
- **Chinese is the source of truth**: when Chinese and English disagree, retranslate the English from the Chinese
- **Keep text short**: never state the same fact twice on the site, subtitles do not repeat the start of the body, and avoid sentimental filler like "the hardest" or "a valuable experience"
- **Tags in pairs**: see Tags above, especially when post tags should merge with project tags

---

## Portfolio cover

For the portfolio line, the one with `featureLayout: true`, **the line URL itself is the cover** and names no station:

```
#/express              ← cover, ideal for copying and sharing
#/express/himcm        ← a specific station
```

- "Enter portfolio" goes to `stops[0]` of that line; the station id is read from config, not hardcoded
- "Exit" slides the cover down and returns home
- Clicking the line on home, its top-bar button, or a `jump` to `express` all land on the cover
- Direct links from tag results and navigation between stations skip the cover

---

## Retro (1995)

Switch to "Retro" at the top right: white background, black text, Times New Roman, blue underlined links, `<hr>` separators, no decoration at all.

**There is no metro in Retro.** No map, no minimap, no strip, no station codes; lines are just ordinary category headings. It is a plain old web page: headings, indices, links, lists.

- The same content data drives two renderers. Content files never need a second version for Retro.
- Tags work in Retro too: all tags appear below the index, and clicking one lists its projects and posts.
- Blog bodies are all expanded in Retro instead of collapsed.
- Line names can override with `retroLabel` ("作品集直快线" is "作品集精选" in Retro); the footer can override with `site.retroFooter`. Omit either to inherit the normal value.
- **Retro does not support dark mode**; switching to Retro automatically disables the theme button.

Practical use: for an admissions reader in a hurry or for someone using a screen reader, a page of plain text works better than any animation.

---

## Help bubbles (question-mark buttons)

Some concepts are not obvious to first-time visitors, so you can attach an explanation. A small `?` appears in the top bar:

```js
// content/_config.js; any line can have help
express: {
  label: { zh: '作品集直快线', en: 'Portfolio Express' },
  help:  { zh: '「直快」借自日本铁道的直通运转……',
           en: '"Express" borrows the Japanese through-service idea…' },
  ...
}
```

**Write `help` and the question mark appears; omit it and nothing appears.** No code changes needed. The Retro switch explanation lives in `Site.ui.eraHelp` in `core.js`.

- Desktop: hover to open, move away to close
- Touch: tap to open; tap again or elsewhere to close
- Keyboard: opens on Tab focus, and only keyboard focus, so it does not fight touch taps
- **In Retro, both the question mark and the bubble disappear**

---

## Trains running on the lines

A few trains move on the map. All are generated from config; none are tied to a specific line:

| Train | Route |
|---|---|
| Spur train | Picks **one random info spur** on the left and shuttles between Central and its terminal stop |
| Main-line train | Picks **one random line from Academic / Life**, runs out along the vertical stem off-screen, waits `offscreenDwell` outside, then returns. It does not traverse the thousands of units to the corner |
| Corridor train | One per main corridor line, **stopping at every station**: waits `stationDwell` at each stop, then moves to the next, reversing at the last stop. Strictly confined between its first and last stop. **This is what you see when you enter the strip** |
| Branch train | One per branch line, shuttling stop by stop between the parent stop and the last branch stop along that branch's `shape` polyline; follows vertical, turning, and diagonal paths |

Parameters live under `trains` in `content/_config.js`:

```js
trains: {
  enabled: true,
  speed: 420,            // world units / second
  dwell: 2400,           // dwell time at both ends for spur trains (ms)
  stationDwell: 2000,    // dwell time at each stop for corridor trains
  offscreenDwell: 5000,  // how long main-line trains wait off-screen before returning
  stemRun: 950,          // how far main-line trains run on the stem (must exceed the visible home half-height)
  length: 96, width: 36  // car body: length along travel / width across
}
```

Trains are drawn **underneath station markers**, so they never cover labels or diamonds. `enabled: false` turns the whole system off. Under "reduce motion" they are automatically disabled; when the page goes to the background they pause to save power.

---

## All tunable parameters

### `content/_config.js` → `corridor`

| Parameter | Value | Effect / what breaks if wrong |
|---|---|---|
| `rise` | 3000 | Vertical stem length. Larger makes the home lines feel like they shoot farther off-screen and moves entry camera farther. Too small and home shows the corner |
| `rowGap` | 105 | Distance between adjacent tracks in a corridor. Larger is airier, but `viewSpan` must grow with it |
| `startX` | 1900 | x coordinate of the first station |
| `step` | 280 | Station spacing. **Increase this when long station names crowd together** |
| `margin` | 320 | Room from the last station to the end of the track |
| `companionGap` | 120 | How far left of the first station a companion track flattens |
| `approach` | 420 | Vertical drop of the 45° approach. Too small and the lower end of the diagonal shows inside the strip; the console warns |
| `railPad` | 120 | Extra left margin past the diagonal start for the scrollable range. If the computed bound is ≤ 0 you can see the corner; the console warns |
| `stemGap` | 20 | Horizontal offset between vertical stems of lines heading the same direction |

### Layout (`assets/css/tokens.css`)

| Variable | Value | Effect |
|---|---|---|
| `--page-max` | 1520px | Maximum page width for ordinary stations |
| `--page-max-feature` | 1760px | Feature (portfolio) stations |
| `--side-w` | 288px | Left sidebar width |
| `--page-gap` | `--sp-8` | Gutter between sidebar and body |
| `--page-pad` | `--sp-7` | Left and right page padding |
| `--measure` | 68ch | Readable body line width in feature layout |

The last four variables also feed `bleed`. On mobile they collapse to zero in the media query, so bleed automatically spans the full screen.

Besides `corridor`, there are `trains` (see the previous section) and `motion.duration` (transition time).

### Per line

| Parameter | Effect |
|---|---|
| `kind` | `'corridor'` (corridor line), `'branch'` (branch line), or `'spur'` (info spur) |
| `row` | Row in the main corridor (−2, −1, 0, 1, 2…). 0 passes straight through Central |
| `parent` / `at` | Branch lines only: parent line id and the parent stop the branch leaves from |
| `shape` / `stopAt` | Branch lines only: polyline vertices relative to the parent stop; distances of stops along the polyline. Omit `stopAt` to distribute evenly |
| `order` | Branch lines only: the branch's own stop order |
| `label` / `retroLabel` / `desc` | Display name, Retro name, one-line description |
| `help` | Adds a question-mark button to the top bar; hover or tap opens this explanation |
| `hideTopbar` | Collapses the entire top bar while on this line. Collapse and reveal are **driven every frame by the camera tween**, on the same timeline and easing as the camera, so the strip and minimap rise with it instead of jumping after the transition. Once settled, moving the pointer within 24px of the top edge slides it back in with a separate 300ms transition, and moving away hides it again. Disabled on touch screens, where the top bar stays visible; branch view is the exception, always auto-collapsing and revealing on a tap near the top edge |
| `color` | Color value or `var(--c-xxx)` |
| `code` | Station code prefix (A1, L2…) |
| `arrow` | Arrow shown after the line name on home |
| `nameAt` | `[x, y, anchor]`, position of the line name on home |
| `labelSide` | `'top'` / `'bottom'` / `'left'` / `'right'`. Works on corridor and branch lines; which side labels sit on |
| `viewSpan` | World height mapped to the zoom (270 for main corridor lines, 320 default for branch lines). **Smaller means larger labels**; too small and labels crowd |
| `journey` | Main corridor lines only: camera keyframes, see below. Branch lines enter at a fixed zoom and scroll as needed |

### Camera keyframes

```js
journey: [
  { seg: 0, f: 0.50, r: 0,  kMul: 2.20, at: 0.32 },  // 1: move up the stem, no tilt
  { seg: 0, f: 0.94, r: -9, kMul: 1.70, at: 0.60 },  // 2: approach the corner, tilt slightly right
  { seg: 1, d: 350,  r: -9, kMul: 1.35, at: 0.72 }   // 3: move right along the corridor
]                                                     // 4: straighten and settle is added by code
```

- `seg` is the polyline segment index, `f` is the fraction within the segment, `d` is world units from the start of the segment
- Using `d` keeps a frame from drifting when the corridor grows longer
- `r` is tilt in degrees, `kMul` is the zoom multiplier relative to the settled zoom
- `at` is this frame's position in the overall timeline (0–1), used to even out pacing between segments
- Waypoints are **computed on the line**, so the line never leaves the frame

Total duration is `motion.duration` (1700ms). Under "reduce motion," the camera snaps directly to place.

### Colors and sizes

Everything lives in `assets/css/tokens.css`. Light values sit in `:root`, dark values in `[data-theme="dark"]`; edit them in pairs.

| Variable | Value | Controls |
|---|---|---|
| `--dur` / `--ease` | 950ms / cubic-bezier | Site-wide transition duration and easing. **Lose either and every `transition` in app.css silently breaks** (an invalid `var()` invalidates the whole declaration), turning the page into hard cuts |
| `--bar-h` | 60px (52px on mobile) | Height of the top bar itself |
| `--bar-shift` | 0 → 1 | Top bar collapse progress. During transitions the camera tween **writes this to `:root` every frame** (putting it on `body` does not work because `--topbar-h` is defined in `calc()` on `:root`, so only the transform would move while layout stays put) |
| `--topbar-h` | Derived from `--bar-shift` | Height the top bar occupies in layout. Reaches zero when collapsed, letting the strip and minimap rise |
| `--strip-h` | 160px (132px on mobile) | Normal strip height. The square minimap and the square at the far left of the top bar both use this variable |
| `--strip-hold` | 0 → 1 | Branch focus expansion. While the top bar is collapsed, the freed height continues into the strip, and the minimap grows into a matching square; driven every frame by the camera tween |

After lowering `--strip-h`, labels get smaller; reduce `corridor.viewSpan` by the same amount to compensate.

---

## Keyboard and mouse

| Key | Action |
|---|---|
| `1` – `9` | Jump directly to each line |
| `←` `→` | Jump to the previous / next stop on the current line |
| `Enter` | Enter when a line name or station is focused |
| `Esc` | Return to Central |

Mouse: home camera is fixed; click a line name or the line itself to enter. On ordinary lines, drag horizontally or use the wheel to view the whole line. In branch view the wheel scrolls vertically and dragging pans; parent-line stops remain in the strip and can be clicked directly. Dragging or scrolling during a transition ends the transition immediately and snaps to place.

---

## Deploying to GitHub Pages

```bash
git init && git add . && git commit -m "init"
git remote add origin https://github.com/your-name/your-repo.git
git push -u origin main
```

Choose `main` branch root under **Settings → Pages → Source**.

- Every project has its own URL, `your-domain/#/academic/himcm`, ready to send to admissions readers; hash routing never 404s on Pages
- Portfolio cover URL: `your-domain/#/express` without a station; station URLs are `your-domain/#/express/<station-id>`
- Tag pages: `#/tags/css`; individual posts: `#/blog/blog/1`
- Do not name a line `tags`; that prefix belongs to tag pages
- **Use lowercase English filenames everywhere.** Chinese filenames silently fail on some systems
- Compress images before committing

---

## Known trade-offs

- **Tilt is kept around 10°.** Any more and text in the strip becomes hard to read. Increase `r` in `journey` for a more dramatic move, but read it yourself first.
- **The strip is draggable, not a fit-everything viewport.** With many stations, either drag or use `←` `→`. To fit everything, reduce `step`; the cost is crowded labels.
- **The minimap is a schematic, not to scale.** A corridor is thousands of world units long; scaling it into a square would squeeze it into a single line. Rows, stops, interchanges, and side-line counts are still counted from data.
- **All three corridor lines share one framing model.** Only the current line shows station names at any time, so labels can sit in the gaps between tracks without colliding.
- **`bleed` does not slide under the left sidebar.** The sidebar is sticky and would fight an image passing beneath it. True full-screen bleed would first require turning the sidebar into a narrow rail or moving it to the top.
- **When the window is very narrow or nearly square**, the home card sits across the bottom edge. The camera measures its height and shifts the view up so the Life line name is never covered. When the card only occupies the bottom-right corner, no shift is applied.
- **The home camera is locked.** The two main lines have no clickable stops on home, so the line names themselves are the entry points, with a transparent hit area larger than the text.
- **Blog posts expand in place and have no standalone page.** Past twenty or thirty posts, consider splitting `posts` into individual stations on a corridor line.
- **With more than 5 corridor lines**, rows in the minimap start to crowd and `viewSpan` must grow a lot, shrinking labels. If you really need it, increase `--strip-h` as well.
