# prasad-anand-portfolio

## Project Overview
- **Name**: Prasad Anand — Portfolio (twenty-two design experiments)
- **Goal**: Present Prasad Anand's identity, background, skills, work history and selected projects. Earlier versions are experiments; **`v22/` is the current portfolio** — five projects shown at equal weight, each with its own small ML figure, over the reactive block-print cliff.
- **`/v1/` — expt-v1** (`v1/`): Minimal, dark-first editorial layout over a decorative three.js scene — spiral particle field, morphing wireframe core, orbit rings, pointer glow and click ripples. JetBrains Mono + Fraunces, ember accent, thin rules. Light/dark theme toggle.
- **`/v2/` — expt-v2 "OBJECTS"** (`v2/`): A warm, tactile 3D tabletop — solid matte objects with real lighting and soft shadows on a paper mat, no glow or wireframes. Clickable objects, printed tags, a paper specimen card, an index rail, three material palettes, keyboard navigation and a linear index fallback. Bold system sans + JetBrains Mono on a cream palette.
- **`/v3/` — v3 "INK"** (`v3/`): A kinetic typography field — 6,200 three.js particles sample words from a canvas and morph between them as you navigate. Paper/night inversion, pointer repulsion, click shockwaves, a pointer reticle, typographic panels and a progress rail. The most distilled of the three: no cards, no objects, no HUD.
- **`/v4/` — v4 "VECTOR"** (`v4/`): An interactive retrieval-augmented generation pipeline built around Prasad's actual domain. Choose a question and watch query encoding, vector search, reranking and grounded generation animate through four 3D stations; the answer panel shows real portfolio content with source citations. Monospace inference-console styling, 3D document shards, similarity bars and flowing data packets.
- **`/v5/` — v5 "A Field Guide"** (`v5/`): A warm, hand-made pop-up book. Paper cutouts, cardboard, real shadows and ink; five chapters unfold tiny dioramas (a desk, a pegboard of tools, tickets, project cards, a paper aeroplane). Fraunces + sans typography, sticky notes, no HUD, no neon, no monospace.
- **`/v6/` — current portfolio** (`v6/`): OilTrace is the centrepiece. A full-viewport three.js SAR-style ocean with an oil slick, advected particles, a backtraced source, and live sliders (wind direction/speed, current, tide, SST) plus scenario presets. Below it: clean, conventional sections for about, toolkit, experience, projects and contact. Earth-observation palette, no HUD/neon/gimmick.
- **`/v7/` — current portfolio "SIGNAL"** (`v7/`): The OilTrace drift field drawn entirely in animated three.js glyphs. Generated ASCII art headline, typed boot sequence, CRT scanlines, a scrolling telemetry ticker and terminal-style controls. Same real portfolio content below.
- **`/v8/` — current portfolio "ATLAS"** (`v8/`): Five live three.js ASCII artworks (drift field, rotating globe, morphing typography, flow-field streamlines, confusion rose) with a plate selector, generated ASCII gallery, ornamental frames and serif display type. The same real portfolio content follows.
- **`/v9/` — current portfolio "An Exhibition"** (`v9/`): A light-first gallery of twelve generative ASCII exhibits (portrait, attention, network, globe, graph, mandala, confusion matrix, terrain, spiral…) covering the whole portfolio — OilTrace is one piece among twelve. Five of the pieces also run live in three.js. Real light/dark theme toggle.
- **`/v10/` — current portfolio "notes, mostly"** (`v10/`): An editorial, personality-driven site. Strong opinions about evaluation, zero-shot, RAG and what happens after the demo; honest notes on process and failure; Pune/student life with dry humour; projects written in a real voice. Light-first with a dark toggle. No ASCII, no dashboards — one subtle three.js noise wash.
- **`/v11/` — current portfolio** (`v11/`): v10 with aesthetic art added — a slowly turning fine-line orbital diagram behind the hero, small engraved-style SVG icons for each section, a centred flourish divider, plus the existing faint three.js noise wash. The writing, personality and theme system are unchanged.
- **`/v12/` — current portfolio** (`v12/`): v11 plus a looping coloured-ASCII video made from the actual `japanese-arch.jpg` photo, in the style of the supplied `ascii-art-mt-fuji.mp4`. Generated with `scripts/gen-ascii-arch.py`; served as `/ascii-arch.mp4` with a poster frame.
- **`/v13/` — current portfolio** (`v13/`): A cinematic name-only hero over the full-screen ASCII film from `ascii-arch.mp4`; scrolling fades the paper scrim in and brings each block in from a direction — about from the left, opinions alternating, process split, place from the right, work rows alternating, now split, contact from both sides.
- **`/v14/` — current portfolio** (`v14/`): v13's structure with the letter-ASCII video swapped for a three.js shader that renders `japanese-arch.jpg` using the `█▓▒░` block ramp at the viewer's native resolution — near-photographic, with only a hint of character texture.
- **`/v15/` — current portfolio** (`v15/`): v14's structure with the background pushed from "literal photo" to "animated print" — posterised duotone, flowing distortion, chromatic fringe, grain, vignette and a visible █▓▒░ halftone, all at native resolution.
- **`/v16/` — current portfolio** (`v16/`): v15's block-print treatment applied to `cliff.avif` — a painterly coastal scene with white clouds, green cliffs and turquoise water. Palette tuned to deep sea-ink, turquoise and warm paper, with a slightly finer 6px halftone.
- **`/v17/` — current portfolio** (`v17/`): v16 with all background motion removed — no flowing distortion, no breathing zoom, no animated grain. The block print is rendered once and only redrawn on resize, so it reads as a still artwork. Scroll reveals, writing and theme toggle unchanged.
- **`/v18/` — current portfolio** (`v18/`): v17 with subtle, input-driven effects: the print grades from cool daylight to warm dusk across the scroll, drifts a few pixels toward the pointer, and zooms 2.5% by the bottom. Interface polish includes a glowing progress line, animated contact underlines and breathing section-head tracking.
- **`/v19/` — current portfolio** (`v19/`): v18 with the hero kicker turned into a small dark label chip (translucent, blurred, warm text) and a stronger shadow on the scroll cue, so small text stays readable over the busy print.
- **`/v20/` — current portfolio** (`v20/`): v19 with the copy rewritten — fewer aphorisms, more concrete claims, no repeated phrases. Three `TODO(content)` comments mark where real anecdotes go: a metric that lied, a project failure, and a specific Pune detail.
- **`/v21/` — current portfolio** (`v21/`): v20 with the three real answers folded in and ML figures added back — an interactive spill-area versus detection chart (the phase-1 discrepancy), a confusion matrix, a RAG pipeline strip, and a sixth belief about what changed in how the user thinks about ML tooling.
- **`/v22/` — current portfolio** (`v22/`): v21 rebalanced so OilTrace is one of five, not the focus. A five-card "system snapshots" gallery gives each project its own small ML figure, and all five work entries have equal-length, specific descriptions.
- **`/`**: a small redirect page linking to all versions (defaults to v22).
- **History**: The original version was a static "Blueprint" engineer's-notebook design (used only as a content source). expt-v1 replaced it; v2 and v3 are separate, intentionally different experiments.

## Architecture / Tech Stack (Vercel static build)
- **Framework**: Vite (static build only, no SSR or framework plugin)
- **3D**: `three` (npm dependency), imported as an ES module and bundled by Vite
- **Folder layout**: `v1/`–`v22/` each hold one version with its own `index.html`, `src/` and `style.css`. Shared assets and all build config stay at the root.
- **Multi-page Vite build**: the root `index.html` (redirect) plus `v1`–`v22` `index.html` files are declared as Rollup inputs in `vite.config.ts`; the shared `three` module is emitted as its own chunk
- **Source modules**: `v1/src/{main,scene}.js`; `v2`–`v9` each have `src/{main,scene,data}.js`; `v10`–`v13` have `src/{main,bg}.js`; `v14`–`v22` have `src/{main,blockscene}.js`
- **Shared static assets**: `public/static/fonts/*.woff2`, `public/logo-*.png`, `public/prasad-anand-resume.pdf` — copied verbatim to `dist/`
- **No backend / no API routes / no serverless functions** — a 100% static site
- **Output**: `npm run build` → `dist/`

## Interactions / Animations (v1)
- **Particle field** — ~4,600 points in a three-arm spiral, slowly rotating with per-point twinkle and a vertical wave; pushes away from the cursor and disperses on scroll.
- **Morphing core** — an icosahedron wireframe displaced by animated noise in a custom vertex shader, rotating continuously and morphing more strongly as you scroll.
- **Orbiting rings** — three thin tori at different tilts, counter-rotating with a breathing opacity.
- **Pointer glow** — a soft additive sprite follows the pointer (fine-pointer devices only).
- **Click ripples** — clicking empty space spawns expanding, dissolving rings in 3D.
- **Camera parallax** — eased camera movement follows the pointer; scroll dollies the camera in and lets the core drift up and contract.
- **Theme-aware 3D** — toggling the theme swaps the shader/line colours and blending mode so the scene reads correctly on both dark and light backgrounds.
- **DOM animation** — staggered scroll-reveal transitions, a live typing terminal in the hero, pulsing availability dot, animated scroll cue, and a filterable project grid.
- **Accessibility** — `prefers-reduced-motion` freezes the scene and skips reveals/typing; all controls are keyboard-focusable; the canvas is `aria-hidden` and decorative.

## Sections in v1 (single long-scroll page, anchor nav)
1. **Top bar** — sticky brand, anchor nav, availability pill, theme toggle
2. **Hero** (`#work`) — headline, lede, CTAs, typing terminal, live "last commit" stat
3. **About** (`#about`) — prose intro + quick-facts aside
4. **Skills** (`#skills`) — four tiers of tech chips
5. **Experience** (`#experience`) — three internships, reverse chronological
6. **Projects** (`#projects`) — filterable five-card grid (all / ml-nlp / systems / web)
7. **Contact** (`#contact`) — email, LinkedIn, GitHub, LeetCode, Codeforces and résumé links
8. **Footer** — quick links

## EXPT-V2 / OBJECTS (`/v2/`)
- **A physical tabletop** — 15 matte solids (knot, octahedron, tiles, dice, pebbles, capsule, discs) sit on a paper mat with etched rings, dashed threads between related objects, and beads travelling along them. One warm directional key light casts real soft shadows; no emissive materials, glow or wireframes anywhere.
- **Interaction** — drag to turn the table with inertia, scroll to zoom, hover to lift an object, click one to open its specimen card; the right-hand index and arrow keys offer alternate navigation; `I` toggles the linear index.
- **Animation** — gentle object bob and rotation, sliding beads, idle table rotation, spring-eased selection lift and scale, and staggered card content reveals.
- **Palettes** — the button cycles CLAY → INK → CITRUS, repainting the paper, object materials, threads and card together.
- **Accessibility** — tags and index entries are real buttons; `prefers-reduced-motion` pauses the scene; linear index mode presents all content without WebGL.
- **Content** — specimen cards reuse the same verified bio, skills, roles, project descriptions and links as v1; the "NOW" object carries the live commit stamp and IST clock.

## V3 / INK (`/v3/`)
- **Text as matter** — each stage word is rasterised to a canvas, sampled into ~6,200 points, and stored as a morph target in a custom vertex shader. Wheel/arrow/rail navigation eases the field from one word to the next.
- **Interaction** — the pointer repels nearby particles, a click sends an expanding shockwave through the field, a crosshair reticle tracks the pointer, and scroll/arrow keys/Home/End change stages. The rail and progress ticks are real buttons.
- **Animation** — per-particle drift and flicker, morph transitions, pointer repulsion, shockwave propagation, camera parallax, a slow hairline orbit ring, staged text reveals and an animated progress line.
- **Palette** — `NIGHT ◐` inverts everything: paper ink becomes pale mint on near-black, and the CSS panel palette flips with the shader uniforms.
- **Accessibility** — all controls are keyboard reachable; `prefers-reduced-motion` freezes drift and snaps morphs; content is real DOM text, not baked into WebGL.

## V4 / VECTOR (`/v4/`)
- **Domain-first concept** — the interface *is* a miniature RAG system: query encoding → vector search → reranking → grounded generation, mapped to four lit 3D stations on a grid floor with a flowing data rail.
- **Interaction** — pick one of five natural-language questions (chips, `1`–`5`, or arrow keys), drag to orbit, scroll to zoom, `R` to replay. Raycast document shards and the generation core report what you inspected in the pipeline log.
- **Animation** — orbiting query tokens, floating document cloud with retrieved docs lifting and highlighting, beams from query to top-k documents, similarity bars easing to their scores, a pulsing generation core with a context-window scan line, and packets travelling the rail.
- **Grounded answers** — each query reveals a real portfolio section with a source line naming the "retrieved documents", plus links/citations. The contact answer carries the live commit stamp and IST clock.
- **Styling** — dark inference-console language: cyan/violet/amber on deep navy, monospace log, cut-corner answer panel, numbered stage rail. Deliberately unlike the paper/typography of v3 and the clay table of v2.

## V5 / A FIELD GUIDE (`/v5/`)
- **Hand-made, not synthetic** — the whole scene is flat paper and cardboard shapes lit by a warm directional light with real soft shadows. No emissive materials, glow, wireframes or neon; cream, coral, mustard, teal and ink.
- **Five pop-up chapters** — about (desk + wonky confusion matrix), skills (pegboard of hanging tools), experience (three stepped tickets), projects (five standing cards with tiny cutouts), contact (paper aeroplane, outbox and stamp).
- **Interaction** — chapter tabs / arrows / keyboard unfold each diorama piece by piece; drag turns the table; clicking any paper piece reveals a short handwritten-style sticky note.
- **Animation** — staggered paper unfolding, gentle sway, drifting dust motes, floating aeroplane, page-turn transitions, sticky-note pop and tab motion.
- **Typography** — Fraunces serif for headings and notes, a plain sans for body copy, cream paper panels with tape and shadows. Deliberately the opposite of the earlier HUD/monospace experiments.

## V6 / current portfolio (`/v6/`)
- **The simulation** — a custom-shaded SAR-like ocean with wave motion and speckle; an irregular spill mask with contour; 900 particles advected through a velocity field built from wind, current, tide phase and sea-surface temperature; a dashed backtrace integrated backwards through that field to a predicted source with a coordinate readout.
- **Interaction** — five sliders and three scenario presets (Calm seas, Monsoon, Strong tide) re-advect the particles and recompute the source live; drag orbits, scroll zooms, clicking the spill reveals a short explanation. Projected labels mark the spill and estimated origin.
- **Content** — ordinary scroll sections below the hero: about, toolkit, three internships, five projects (each with links), contact. Sticky nav, scroll reveals, live commit stamp and IST clock.
- **Style** — dark Earth-observation palette (deep teal, amber annotations), system sans with mono used only for coordinates and data, thin rules and dense but readable panels. The page states plainly that the model is illustrative and not an operational product.
- **Accessibility** — reduced motion pauses the simulation; canvas is decorative/aria-described; all controls are real range inputs and buttons with keyboard support.

## V7 / SIGNAL (`/v7/`)
- **ASCII as the medium** — the ocean, slick, drifting particles and backtrace are all glyph point-sprites sampled from a canvas-generated character atlas in a custom shader. Wave height swaps characters through ` .:-=+*#%@`; the slick uses `%`/`@`; the trail uses `>`; the source is an `X` ring.
- **More motion** — per-glyph flicker, wave-driven character changes, pointer ripple, advected particle glyphs, pulsing trail/source, typed boot log, blinking cursor, scrolling telemetry ticker, glowing live dot and staggered section reveals.
- **Generated ASCII art** — `asciiArt()` rasterises "OILTRACE" into block characters; small ASCII icons (satellite, wave, document) are placed in the content sections. No images, no icon fonts.
- **Interaction** — the five OilTrace sliders and three presets still drive the drift and recompute the source live; drag orbits, scroll zooms, clicking the slick shows an explanation.
- **Style** — phosphor green + amber on near-black, CRT scanlines, monospace everything: a vintage telemetry terminal rather than a modern AI dashboard.

## V8 / ATLAS (`/v8/`)
- **Five artworks, one renderer** — every plate is drawn with the same glyph-sprite shader: DRIFT (oil slick + advected particles + backtrace), GLOBE (rotating glyph planet with a great-circle trace), TYPE (canvas-sampled words morphing between OILTRACE / PRASAD / DRIFT / SOURCE / CONTACT), FIELD (90 animated flow streamlines of glyphs) and MATRIX (a pulsing radial confusion study).
- **Motion** — glyph flicker, per-plate rotation and pulsing, morphing typography, streamline advection, plate dissolve/reveal on switch, camera easing between per-plate viewpoints, CRT scanlines and staggered reveals.
- **Interaction** — plate rail, arrow keys or clicking the canvas to switch artworks; the five drift sliders and presets still re-advect the field and recompute the source; projected slick/source labels on the drift plate.
- **Printed counterparts** — `data.js` generates static ASCII plates (wave, globe, rose, matrix, word art) shown in an ornate framed gallery with corner marks and hover motion.
- **Style** — warm paper-white ink on near-black, Fraunces serif display headings against monospace data, amber/green accents. An art book rather than a dashboard.

## V9 / An Exhibition (`/v9/`)
- **Balanced content** — twelve ASCII exhibits cover the whole portfolio: a portrait and spiral for about, attention/layers/terrain for skills, globe/confusion for experience, OilTrace/DocuSense/graph/wellness for projects, and a mandala for contact. OilTrace is one piece, not the whole site.
- **Light first** — cream paper gallery with dark ink by default. The header toggle switches to a charcoal room with luminous glyphs; the live three.js shader swaps colours and blending mode, and the choice persists in `localStorage`.
- **Twelve generated prints** — `data.js` builds each artwork procedurally (value noise, radial fields, graph edges, attention diagonals, word rasterisation). The gallery shows them as framed plates with corner marks and hover lift.
- **Five live pieces** — morphing typography, rotating glyph globe, attention heatmap, mandala and flow field run in three.js behind the hero, switchable from the feature panel or arrow keys.
- **Motion** — glyph flicker, morphs, rotation, pulsing fields, flowing streamlines, plate reveals and theme crossfade.

## V10 / notes, mostly (`/v10/`)
- **Writing is the design** — five opinion pieces ("the evaluation is the work", "most demos are one lucky example", "zero-shot is not magic", etc.), a two-part honest process section, a Pune/student-life section, and project descriptions written in a real voice with self-aware asides instead of spec lists.
- **three.js, barely** — `src/bg.js` is one full-screen quad with a slow fbm noise shader at ~5–7% opacity, tinted by theme and drifting slightly toward the pointer. It sets a mood and never competes with the text.
- **Theme** — light paper default with a dark mode toggle; persisted in `localStorage`; the background shader's tint and strength change with it.
- **Interaction** — sticky section nav, scroll progress line, scroll reveals, smooth anchors, live commit stamp and IST clock. Nothing else.
- **Typography** — Fraunces for display and ledes, a plain system sans for body copy, JetBrains Mono only for small labels. Deliberately no ASCII art or generative gimmicks.

## V11 / notes, mostly + art (`/v11/`)
- **Art, quietly** — an inline SVG ink diagram sits behind the hero: concentric circles, two tilted ellipses, radial ticks, small dots and one orbiting point. Three nested groups rotate at different speeds (90s / 55s / 14s). It uses `currentColor` so it follows the theme, at 17% opacity in light mode and 22% in dark.
- **Section engravings** — each section heading gets a small thin-stroke SVG icon (target, loop, map pin, pages, clock, envelope) beside its number. A simple diamond-and-rule flourish separates the hero from the first section.
- **Unchanged from v10** — all the writing, opinions, Pune notes, project copy, light/dark toggle with persisted preference, scroll progress, nav, reveals, live commit and clock.
- **three.js** — still only the faint full-screen noise wash in `src/bg.js`.

## V12 / notes + japanese arch (`/v12/`)
- **Real source art** — `scripts/gen-ascii-arch.py` converts the supplied `japanese-arch.jpg` into a coloured-ASCII loop: each 10px character cell is drawn with the average colour of the corresponding photo pixels, using a glyph atlas and numpy, then piped to ffmpeg. A slow breathing zoom and a travelling wave through the water give the still image motion. Output: `public/ascii-arch.mp4` (1920×1080, **60fps**, 8s seamless loop) plus `public/ascii-arch-poster.png`.
- **Full-bleed background** — the muted, autoplaying, looping `<video>` now covers the **entire hero**. A soft gradient scrim fades the paper colour in from the left (top-to-bottom on mobile) so the headline and copy stay legible while the ASCII art fills the whole background. The orbital ink diagram from v11 remains at low opacity on top.
- **Reduced motion** — autoplay is disabled and the poster frame is shown.
- **Everything else** — all v11 writing, art elements, theme toggle, three.js noise wash, nav and live details are unchanged. The earlier procedural seascape was removed.

## V13 / name + directional reveals (`/v13/`)
- **Hero** — nothing but the name, a small kicker and a scroll cue over the full-screen 60fps ASCII arch video. The fixed paper scrim starts at opacity 0 so the film is clearly visible, then fades in across the first 75% of the hero scroll; the top bar swaps from translucent dark to paper at the same point.
- **Directional motion** — every block carries `.reveal-left`, `.reveal-right` or `.reveal-up`. An IntersectionObserver adds `.in` as each enters; CSS eases an 80–90px slide plus fade over ~0.9s. About enters left, opinion rows alternate, process/place split left-right, project rows alternate, now splits, contact comes from both sides and the pull quote rises from below.
- **Same substance** — all v10–v12 writing, the live commit/clock, progress line, theme toggle and three.js noise wash remain.

## V14 / block-rendered photo (`/v14/`)
- **Native resolution** — `src/blockscene.js` is a single full-screen three.js quad. It samples `/japanese-arch.jpg` and draws it through a four-cell glyph atlas of `█ ▓ ▒ ░` (from Consolas, verified distinct densities). Cell size scales with `devicePixelRatio`, so the block texture lands at the viewer's real resolution — 1080p, 1440p or 4K — instead of being an upscaled video.
- **Near-identical, with a hint** — brightness is quantised to the four densities, but the final colour is `photo * mix(1.0, 0.62 + 0.62 * glyphMask, 0.42)`. The photograph stays dominant; the blocks are a subtle texture over it. A very slow breathing zoom keeps the image alive.
- **Same structure** — name-only hero, scroll-driven scrim, top-bar swap, directional side reveals, writing, theme toggle, progress line and live details are unchanged from v13. Reduced motion freezes the zoom.

## V15 / animated block print (`/v15/`)
- **Artistic twist** — `src/blockscene.js` still renders `/japanese-arch.jpg` through the `█▓▒░` glyph atlas at native resolution, but now posterises it into six bands, maps luminance through an ink-blue → teal → warm-paper duotone, keeps 32% of the original colour (so the red torii survives), and applies flowing UV distortion, chromatic fringing, animated film grain and a vignette.
- **Stronger halftone** — cell size is 7 CSS pixels × DPR and the glyph modulation is more pronounced, so the block texture reads as a print technique rather than a subtle overlay. The arch stays recognisable but the image is clearly an artwork.
- **Same experience** — name-only hero, scroll-driven scrim, directional side reveals, writing, theme toggle, live details. Reduced motion freezes the distortion and grain.

## V16 / cliff print (`/v16/`)
- Same animated print pipeline as v15 — posterisation, duotone, distortion, chromatic fringe, grain, vignette and the `█▓▒░` halftone at native resolution — but sourced from `cliff.avif` instead of the arch photo.
- Palette tuned for the coastal scene: sea-ink `rgb(6,23,36)`, turquoise `rgb(28,122,140)` and warm paper `rgb(237,224,184)`. Cell size 6 CSS pixels × DPR for a slightly finer texture.
- All v15 structure and interactions remain: name-only hero, scroll scrim, directional section reveals, writing, theme toggle and live details.

## V17 / still cliff print (`/v17/`)
- **No nausea** — the flowing UV distortion, breathing zoom and time-varying grain from v16 are gone. The shader is deterministic: posterised duotone, static grain, vignette and the `█▓▒░` halftone, drawn once when the texture loads and only redrawn on resize. No animation loop runs for the background.
- **Motion where it helps** — the page scrim still fades in with scroll, and each section still slides in from its own side. Reduced-motion visitors see everything immediately.
- **Same content** — name hero, writing, theme toggle, progress line and live details unchanged.

## V18 / reactive print (`/v18/`)
- **Effects without motion** — everything in the background is driven by input, never by time. There is no animation loop: `blocks.update(progress, pointerX, pointerY)` redraws only when the page scrolls or the pointer moves, throttled to one frame.
- **Scroll grade** — the duotone crossfades from sea-ink/teal/warm-paper at the top to indigo/plum/amber at the bottom, plus a 2.5% zoom by the end.
- **Pointer drift** — the image shifts at most ~0.8% of its width toward the cursor. No warping, no waves.
- **Interface polish** — progress line glows, contact links get a sweeping underline, section headings ease their letter-spacing on hover.
- **Same structure** — name hero, scroll scrim, directional reveals, writing, theme toggle and live details unchanged.

## V19 / legible print (`/v19/`)
- **Fixed contrast** — the hero kicker sits in a dark translucent chip with a blur and warm text (`#ffc9a3`), so the small "AI / ML ENGINEER · PUNE, INDIA" line reads clearly against the bright, blocky sky. The scroll cue gets a strong text shadow.
- Everything else — reactive duotone grade, pointer drift, still print, directional reveals, theme toggle and content — is unchanged from v18.

## V20 / rewritten copy (`/v20/`)
- **Less aphorism, more substance** — replaced stock lines ("I'm not fast, I'm persistent", "the part after the demo is the product") with concrete, technically specific claims: a split that leaks, a label set that is the model, a retriever blamed for the generator's failure.
- **Projects** — each entry now says what the actual hard part was, instead of ending in a witty aside.
- **Tone** — same voice, less performance. The three real anecdotes (metric that lied, project failure, specific Pune detail) are marked with `TODO(content)` comments in `v20/index.html` and will be filled in once provided.
- **Design** — unchanged from v19.

## V21 / answered copy + ML figures (`/v21/`)
- **Real answers** — OilTrace phase 1 got unreliable when slicks were too small or too large; Pune is stated factually as where the user is from (no forced colour); a sixth belief records changing their mind about ML being too hard without assistance / assistants replacing the thinking.
- **ML figures back** — an inline SVG detection-vs-area chart with a slider that moves a marker and reports `missed / borderline / stable / fragmented`, a four-by-four confusion matrix grid, and a QUERY → RETRIEVE → RERANK → GENERATE strip.
- **Same design** — reactive block print, legible hero labels, directional reveals, theme toggle and live details unchanged.

## V22 / five equal projects (`/v22/`)
- **Rebalanced** — OilTrace is no longer the centre of the site. The work section gives all five projects two-sentence, equal-length descriptions, each with a concrete detail rather than a witty aside.
- **System snapshots** — the ML figure section became a five-card gallery: OilTrace detection-vs-area (still interactive), DocuSense document-to-JSON, WellnessPlus signals, Blood Bank flow, and the zero-shot confusion matrix. Each is one card among five.
- **Same design** — reactive block print, legible hero, directional reveals, theme toggle and live details unchanged.

## Live last-commit stamp
The hero stat reads the public GitHub API so a commit to *any* public repo refreshes it on page load, on tab focus, and every five minutes while the tab is open. It falls back to the public events feed, then the site repo; an em-dash remains if GitHub is unreachable or rate-limited.

## Fonts (self-hosted)
JetBrains Mono and Fraunces are vendored as woff2 in `public/static/fonts/` (latin + latin-ext), with `@font-face` rules at the top of `v1/style.css`. No request reaches Google Fonts.

## Security headers & CSP
`vercel.json` sets a strict CSP plus HSTS and other hardening headers on every path.

- `script-src` pins a sha256 of the single inline `<script>` in `v1/index.html` (the pre-paint theme resolver). `npm run csp-hash` reads that file now. **Keep the block byte-for-byte identical** and rerun the script if you edit it, then paste the new value into `vercel.json`.
- Bundled module scripts are served from `'self'`, so they are allowed by the existing policy.
- `style-src` needs `'unsafe-inline'` for inline `style="--d:…"` reveal delays.
- `connect-src` allows `https://api.github.com` for the live commit stamp.
- On Vercel preview deployments the injected Vercel toolbar may be blocked by `script-src 'self'`. Production is unaffected.

## Deployment
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Vercel**: connect the repo in the dashboard, or run `vercel` / `vercel --prod` after `npm install -g vercel`.
- **Local preview**: `npm install && npm run build && npm run preview` → `/v22/` (current) and `/v1/` … `/v21/` (localhost:4173). Vite preview needs the trailing slash on subdirectories; Vercel's `cleanUrls` serves the clean paths too.

## Notes
- The Vite build prints a chunk-size warning because three.js is bundled into one ~545 kB file (≈138 kB gzip). This is expected for a dependency-free 3D scene and does not affect correctness.
- WebGL failures are caught: the site adds a `no-webgl` class and remains fully usable as a plain static page.

- **Last Updated**: 2026-11-18 (three.js redesign)
