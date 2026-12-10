# Pitch Animations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Click-driven builds tied to ▶ marks in the speaker script, plus Morph glides between slides, written into `pitch/AniLink_Pitch.pptx` as the last step of the deck build.

**Architecture:** `content.js` carries ▶ click marks. A new `animations.js` declares each slide's transition and its ordered click groups (by shape name). A new `animate.js` turns that into `<p:transition>`/`<p:timing>` XML and writes it into the saved `.pptx`. `build-deck.js` names the Morph shapes, checks that ▶ counts match the click groups, and calls `animate.js`. Real PowerPoint 2024 (reached by starting `POWERPNT.EXE /automation` and attaching with `GetActiveObject`, not COM creation, because WPS has hijacked that) provides reference XML and the final check.

**Tech Stack:** Node 24 (`node:test`), pptxgenjs 4 + its bundled JSZip, docx, sharp, PowerShell 5.1, Microsoft PowerPoint 2024 (`C:\Program Files\Microsoft Office\root\Office16\POWERPNT.EXE`).

**Spec:** `Application/docs/superpowers/specs/2026-12-11-pitch-animations-design.md`

## Global Constraints

- Work in `pitch/build/`. Run node with `NODE_PATH` set to `pitch/build/node_modules`. In Git Bash: `NODE_PATH="$(cygpath -w "$PWD/node_modules")" node …`
- **No git writes.** `pitch/` is gitignored. Backup: `pitch/build/backup-2026-12-11/`.
- Never create PowerPoint through COM (`New-Object -ComObject PowerPoint.Application` opens WPS). Start `POWERPNT.EXE /automation`, attach with `[Runtime.InteropServices.Marshal]::GetActiveObject("PowerPoint.Application")`, check `.Path` contains `Office16`, and stop only the process you started.
- No change to slide text, layout, colors or images. Only internal shape names may change.
- Clicks per slide (▶ count = click groups): `[0, 4, 4, 7, 8, 5, 4, 3, 1]`, total **36**.
- Transitions: slide 1 Fade 0.7 s. Slides 2–8 Morph (by object) 1.0 s with a Fade fallback. Slide 9 Fade through black 0.8 s.
- Effects and durations: `float` 0.5 s (Float In, text) · `fade` 0.4 s (shapes and images) · `zoom` 0.4 s (fade + subtle zoom, discs and logos) · `wipe` 0.4 s from left (arrows) · `wipeDown` 0.4 s from top (SDG tiles) · `pulse` 0.5 s (Grow/Shrink to 105% with auto-reverse). No element longer than 0.8 s, and no click group longer than 1.2 s. Items in a group stagger by 0.1 s "with previous", in reading order.
- A Morph target (a `!!` name shared with the previous slide) is visible when the slide arrives and never gets an entrance effect.
- Script word count stays **681**, because ▶ is not counted as a word.

## Review Focus

- The script is edited later and a ▶ is lost or added → the build stops with a message naming the slide and both counts. Test in Task 4, step 1.
- The build runs twice → the timing is replaced, not duplicated (same click counts). Test in Task 4, step 1.
- The deck is opened in WPS by double-click → it still renders all 9 slides, with fades instead of glides. Test in Task 4, step 5 (`render.ps1`).
- A shape name in `animations.js` doesn't exist on its slide (for example after a heading is reworded) → the build stops naming the slide and the shape. Test in Task 3, step 1.
- A Morph target is accidentally given an entrance effect, so it pops instead of gliding → the spec check rejects it. Test in Task 4, step 1.

---

### Task 1: ▶ click marks in the script and script documents

**Files:**
- Modify: `pitch/build/content.js`
- Modify: `pitch/build/build-script.js` (word count, tips, ▶ in .md/.docx)
- Create: `pitch/build/test/content.test.js`

**Interfaces:**
- Produces: `content.js` strings containing the standalone token ` ▶ ` (a space on each side) at each click point. `MARK = "▶"` and `clickCount(slide) -> number` exported from `content.js`, used by Task 4.

- [ ] **Step 1: Write the failing tests** in `test/content.test.js` (`node:test` + `node:assert/strict`):
  - `clickCount` per slide `deepEqual [0,4,4,7,8,5,4,3,1]`, and the sum is `36`.
  - The word count over all slides, ignoring `▶` tokens, `=== 681`.
  - Each slide's marks sit right before the phrases in the spec's "Slide by slide" section. Assert `includes` for these: slide 2 `"▶ At harvest"`, `"▶ can't tell"`, `"▶ and doesn't know which seller"`, `"▶ So the farmer"`. Slide 5 `"▶ A farmer posts"`, `"▶ A buyer opens"`, `"▶ They agree"`, `"▶ it becomes"`, `"▶ the buyer pays"`, `"▶ the buyer leaves"`, `"▶ It already covers"`, `"▶ and our company website"`. Slide 9 `"▶ Thank you,"`.
  - After `build-script.js` runs, `AniLink_Pitch_Script.md` contains 36 `▶` and the tip `"▶ means click to reveal the next piece on the same slide. [CLICK >] means click to the next slide."`
- [ ] **Step 2: Run and confirm it fails.** Run `node --test test/content.test.js`. Expected: FAIL, because `clickCount` is not exported.
- [ ] **Step 3: Implement.** Insert the marks into `content.js` per the spec's slide-by-slide ▶ positions, and change no other words. In `build-script.js`: `words()` ignores `▶`, replace the "Click to the next slide…" tip with the text above, and in the `.docx` split paragraphs on `▶` and render it as a bold orange run (`ORANGE`).
- [ ] **Step 4: Run and confirm it passes.** Run `node build-script.js && node --test test/content.test.js`. Expected: PASS, and the log reads `681 words`.

### Task 2: Real-PowerPoint tooling: reference XML and deck inspector

**Files:**
- Create: `pitch/build/ppt.ps1` (dot-sourced helper: `Start-RealPowerPoint` returns `@{ App; Process }`, `Stop-RealPowerPoint $h`)
- Create: `pitch/build/reference/capture.ps1` → writes `pitch/build/reference/ref.pptx` and `reference/slideN.xml`
- Create: `pitch/build/verify-deck.ps1 -Path <pptx>` → prints JSON

**Interfaces:**
- Produces: `reference/slide1.xml`…: real PowerPoint XML for, on separate slides, Float In, Fade, Zoom, Wipe-from-left, Wipe-from-top, Grow/Shrink 105% auto-reverse, an After-Previous first effect (auto-start), and transitions Morph, Fade, Fade-through-black. Task 3 copies their preset ids, filters and structure.
- Produces: `verify-deck.ps1` JSON `[{ slide, entryEffect, clicks, effects, names: [..] }]`. `clicks` = MainSequence effects with `Timing.TriggerType == 1` (on page click). Also prints `reference` entryEffect values for Morph, Fade and Fade-through-black read from `ref.pptx`.

- [ ] **Step 1: Write `ppt.ps1` and `verify-deck.ps1`.** Open with `Presentations.Open(path, ReadOnly=-1, Untitled=0, WithWindow=0)`. The whole run is wrapped in a 90 s job timeout, so a repair dialog fails the run instead of hanging.
- [ ] **Step 2: Run it on today's deck.** Run `powershell -File verify-deck.ps1 -Path ..\AniLink_Pitch.pptx`. Expected: 9 slides, every `clicks: 0`, and `.Path` contains `Office16`.
- [ ] **Step 3: Write and run `reference/capture.ps1`.** It uses `Slides.AddSlide`, `Shapes.AddTextbox`/`AddShape`, `TimeLine.MainSequence.AddEffect` (constants such as `msoAnimEffectFloat`, `msoAnimEffectFade`, `msoAnimEffectZoom`, `msoAnimEffectWipe` with direction, `msoAnimEffectGrowShrink`), and `SlideShowTransition.EntryEffect` (Morph via `ppEffectMorphByObject` = 3955. If PowerPoint rejects it, write the Morph transition XML by hand on that reference slide, `<p159:morph option="byObject"/>` inside `mc:AlternateContent`, re-open it in PowerPoint to read back its `EntryEffect`, and note this in the ledger). Then it saves `ref.pptx` and unzips `ppt/slides/slide*.xml` into `reference/`. Expected: each reference slide XML has a `<p:timing>` or `<p:transition>`, and the Morph one contains `p159:morph`.

### Task 3: `animate.js`: XML generation and .pptx post-processing

**Files:**
- Create: `pitch/build/animate.js`
- Create: `pitch/build/test/animate.test.js`

**Interfaces:**
- Consumes: the Task 2 reference XML (preset ids, filters, the `afterEffect`/`withEffect` node types, the auto-start condition, and Morph markup with `mc:AlternateContent`).
- Produces:
  - `type Item = { name: string, effect: 'float'|'fade'|'zoom'|'wipe'|'wipeDown'|'pulse' }`, `type Group = Item[]`
  - `type SlideAnim = { transition: 'fade'|'morph'|'fadeBlack', auto?: Group[], clicks: Group[] }`
  - `transitionXml(kind) -> string`
  - `timingXml(slideXml: string, anim: SlideAnim, slideNo: number) -> string`, which resolves names to `cNvPr id`s and throws `Error("slide N: no shape named \"X\"")` on a missing name
  - `async applyAnimations(pptxPath: string, anims: Record<number, SlideAnim>) -> void`, which removes any existing `<p:transition>`/`<p:timing>` and inserts new ones after `<p:clrMapOvr>`, in schema order, keeping `extLst` last
  - `async renameShapes(pptxPath, renames: Record<number, Record<string,string>>) -> void`, used for `!!` names and the slide 1 body rename

- [ ] **Step 1: Write the failing tests** in `test/animate.test.js`, using a small hand-made slide XML fixture with shapes `A` (id 4) and `B` (id 5):
  - `transitionXml('morph')` includes `p159:morph` and a `<mc:Fallback>` containing `<p:fade`. `'fadeBlack'` includes `thruBlk="1"`.
  - `timingXml` with `clicks: [[{name:'A',effect:'float'}],[{name:'B',effect:'fade'},{name:'A',effect:'pulse'}]]` has 2 `delay="indefinite"` click pars, targets `spid="4"` and `spid="5"`, has the second item delay `100`, and uses the same preset ids as the reference XML.
  - `auto: [[…]]` produces a first par that starts without a click (the reference auto-start condition).
  - A missing name throws `/slide 3: no shape named "Nope"/`.
  - `applyAnimations` run twice on a copy of `backup-2026-12-11/AniLink_Pitch.pptx` leaves exactly one `<p:timing>` per animated slide.
- [ ] **Step 2: Run and confirm it fails.** Run `node --test test/animate.test.js`. Expected: FAIL, because the module is not found.
- [ ] **Step 3: Implement** `animate.js` to the signatures above, copying markup from `reference/`. Load JSZip as `require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }))`.
- [ ] **Step 4: Run and confirm it passes.** Run `node --test test/animate.test.js`. Expected: PASS.

### Task 4: Slide animation spec, wiring and full verification

**Files:**
- Create: `pitch/build/animations.js` (exports `ANIMS: Record<1..9, SlideAnim>`, `MORPH: Record<slideNo, string[]>` listing the `!!` names per slide, and `checkAnims(ANIMS, MORPH, clickCounts) -> void`)
- Modify: `pitch/build/build-deck.js` (object names, `--out <path>` and `--no-animate` flags, guard, post-process, NODE_PATH note in the header)
- Create: `pitch/build/test/deck.test.js`

**Interfaces:**
- Consumes: `clickCount` (Task 1), `applyAnimations`/`renameShapes` (Task 3), `verify-deck.ps1` (Task 2).
- Morph names (identical on both slides of each pair): slide 1 "App preview" and slide 2 "Produce photo" → `!!hero`. Slide 2 problem circles and icons → `!!disc1-3`/`!!icon1-3`. Slide 3 pillar circles and icons → `!!disc1-3`/`!!icon1-3`, pillar cards → `!!card1-3`. Slide 4 feature cards 1–3 → `!!card1-3`, feature circles and icons 1–6 → `!!disc1-6`/`!!icon1-6`. Slide 5 step circles and icons → `!!disc1-6`/`!!icon1-6`, stat cards → `!!stat1-3`. Slide 6 path pills → `!!stat1-3`, Sellers card → `!!panel`. Slide 7 Plans panel → `!!panel`. The slide 1 body placeholder is renamed `Subtitle` so it can't match slide 2's eyebrow.
- Click groups: exactly the spec's "Slide by slide" section. Each group lists every non-Morph-target shape revealed on that click (heading and text by `objectName`, `float` for text, `fade`/`zoom` for shapes, `wipe` for arrows, `wipeDown` for SDG tiles, `pulse` for `!!panel` on slide 7 click 4). Slide 1 and slide 9 openings go in `auto`.

- [ ] **Step 1: Write the failing tests** in `test/deck.test.js`:
  - `checkAnims` passes for `ANIMS`/`MORPH` with `[0,4,4,7,8,5,4,3,1]`. It throws `/slide 4: 6 ▶ marks but 7 click groups/` when given a count of 6 for slide 4. It throws `/slide 3: "!!disc1" glides in and must not have an entrance effect/` when a fixture puts `!!disc1` in slide 3's clicks.
  - After `node build-deck.js` runs, the built `.pptx` has, per slide, a click-par count of `[0,4,4,7,8,5,4,3,1]`, slides 2–8 contain `p159:morph`, slide 9 has `thruBlk="1"`, every `MORPH` name exists on its slide, and the notes XML across all slides holds 36 `▶`.
  - Running the build a second time produces the same click counts.
- [ ] **Step 2: Run and confirm it fails.** Run `node --test test/deck.test.js`. Expected: FAIL, because `animations.js` is missing.
- [ ] **Step 3: Implement** `animations.js` and wire up `build-deck.js`. Order: write → `applyTheme` → (unless `--no-animate`) `checkAnims` → `renameShapes` → `applyAnimations`. Speaker notes keep ▶ inline.
- [ ] **Step 4: Run and confirm it passes.** Run `node build-deck.js && node build-script.js && node --test test/`. Expected: all PASS.
- [ ] **Step 5: Check in real PowerPoint and WPS.**
  - Run `powershell -File verify-deck.ps1 -Path ..\AniLink_Pitch.pptx`. Expected: it opens without error or timeout; clicks are `[0,4,4,7,8,5,4,3,1]`; slides 1 and 9 have effects > 0 with 0/1 clicks; `entryEffect` is the reference Morph value on slides 2–8, the Fade value on slide 1 and the Fade-through-black value on slide 9.
  - Run `powershell -File render.ps1` (WPS). Expected: 9 PNGs, no error.
- [ ] **Step 6: Confirm nothing moved.** Build `--no-animate --out %TEMP%\plain.pptx`. Export both decks' slides through real PowerPoint at 1600×900 (add a `-Export <dir>` switch to `verify-deck.ps1`). Compare with sharp, mean absolute pixel difference per slide. Expected: `< 1%` on every slide.
- [ ] **Step 7: Hand over.** Tell the owner what to rehearse: open PowerPoint 2024 first, then File › Open the deck, and click through Slide Show once. List the changed files. The owner handles version control.
