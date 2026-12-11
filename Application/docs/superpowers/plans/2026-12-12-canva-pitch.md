# Canva Pitch Deck Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build "AniLink Pitch (Canva)", a Canva copy of `pitch/AniLink_Pitch.pptx` with the same 9 slides, the same 36 script-synced click reveals and smoother Canva animations.

**Architecture:** Import the existing `.pptx` into Canva, so the layout carries over exactly. Copy the speaker notes with the Canva connector. Then set every transition and click animation by hand in the Canva editor through Claude in Chrome, because the Canva connector cannot set animations. Each slide is checked in Present mode by counting its clicks.

**Tech Stack:** Canva connector (`mcp__claude_ai_Canva__*`), Claude in Chrome (`mcp__claude-in-chrome__*`), Node (only for one small notes script).

**Spec:** `Application/docs/superpowers/specs/2026-12-12-canva-pitch-design.md`. Read it first. The PowerPoint click map it reuses is in `Application/docs/superpowers/specs/2026-12-11-pitch-animations-design.md` ("Slide by slide"). The copy you need is in Task 4–6 below.

## Global Constraints

- **No git writes at all.** The owner does all version control. `pitch/` is gitignored anyway.
- **Do not change** `pitch/AniLink_Pitch.pptx`, `pitch/build/*.js` (except the new `canva-notes.js`) or any script wording.
- **Never upload the `.pptx` to a third-party host** to get a public URL. Import only through `create-upload-url` or Canva's own upload in Chrome.
- Owner is on the **Canva free plan**: use **Appear on click**, **Click Order** and the **Match and move** transition. **No Magic Animate.**
- Per-slide click counts must be exactly **[0, 4, 4, 7, 8, 5, 4, 3, 1]** (slides 1–9), **36 total**.
- Effects: about **1 s max per element**. **No** bounce, spin, tumble, fly-in from off-screen or count-up numbers.
- **Anything that glides in via Match and move must have no entrance animation** and must be visible when the slide lands.
- Before **committing** any `edit-design` transaction, show the owner the preview and get an explicit yes (the connector requires it).
- Chrome: call `tabs_context_mcp` first, work in a **new tab**, never trigger browser dialogs. If one UI step fails 2–3 times, **stop and ask the owner**.
- Load tools in one go: `ToolSearch "select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__find,mcp__claude-in-chrome__file_upload,mcp__claude-in-chrome__tabs_close_mcp"` and `ToolSearch "select:mcp__claude_ai_Canva__create-upload-url,mcp__claude_ai_Canva__read-design,mcp__claude_ai_Canva__edit-design,mcp__claude_ai_Canva__search-designs,mcp__claude_ai_Canva__help"`. For a question about how a Canva feature works, ask `mcp__claude_ai_Canva__help`; don't guess.

## Review Focus

1. **Leftover PowerPoint animations after import.** They would add extra clicks. Expected: none are left (checked in Task 2).
2. **A Match and move element that also has an entrance effect.** It pops or flickers on arrival. Expected: matched pieces just glide (checked in Tasks 3–6).
3. **Fonts swapped on import**, so text wraps or overflows its card. Expected: each page matches `pitch/build/render/slide-N.png` (checked in Task 2).
4. **Click Order out of script order.** Canva adds new click items at the end of the list. Expected: Present mode reveals in ▶ order (checked per slide in Tasks 4–6).
5. **Pressing ← (back) in Present mode during the talk.** Expected: the slide goes back and the presenter can click forward again without hidden pieces staying stuck. Check this once on slide 5 in Task 7.

---

### Task 1: Speaker-notes generator

**Files:**
- Create: `pitch/build/canva-notes.js`

**Interfaces:**
- Consumes: `require("./content.js")` → `{ slides, MARK, clickCount }`. Each slide has `n, time, title, cue, script[]`.
- Produces: `node canva-notes.js` prints JSON `[{ n, clicks, notes }]` (9 items). `notes` uses the exact format the PowerPoint uses (`build-deck.js:100`): `` `[${time}]  ${title.toUpperCase()}\nCue: ${cue}\n\n${script.join("\n\n")}\n\n${n < 9 ? "[CLICK >]" : "[END]"}` ``

- [ ] **Step 1: Write `canva-notes.js`.** It maps `slides` to `{ n, clicks: clickCount(s), notes }` and prints the result with `JSON.stringify(..., null, 2)`.
- [ ] **Step 2: Verify.** Run `cd pitch/build && node -e "const a=JSON.parse(require('child_process').execSync('node canva-notes.js'));console.log(a.length,a.map(x=>x.clicks).join(','),a[8].notes.endsWith('[END]'))"`. Expected: `9 0,4,4,7,8,5,4,3,1 true`

### Task 2: Import the deck into Canva

**Files:** none local. Output: Canva design "AniLink Pitch (Canva)" (record its design ID and edit URL in your progress notes).

- [ ] **Step 1: Try the connector import.** Call `create-upload-url`, then POST the raw bytes: `curl -sS -X POST -H "Content-Type: application/octet-stream" --data-binary "@C:/Users/ANGELO GALLEROS/GitHub/AniLink/pitch/AniLink_Pitch.pptx" "<upload_url>"`. If the response gives a **design** ID, use it. If it only gives an asset (not an editable presentation), go to Step 2.
- [ ] **Step 2 (fallback): Import through Chrome.** Open canva.com in a new tab and use Canva's upload/import with `file_upload` on that path. Open the resulting design.
- [ ] **Step 3: Rename it** to `AniLink Pitch (Canva)` (`edit-design` `update_title`, then commit after the owner says yes).
- [ ] **Step 4: Check the layout.** For each of the 9 pages, compare `read-design` thumbnails with `pitch/build/render/slide-N.png`. Expected: same text, images, colors and positions. Fix font or position drift with `edit-design` (`format_text`, `position_element`, `resize_element`). Get the owner's yes before committing.
- [ ] **Step 5: Remove imported motion.** In the editor, open Animate on each page. Remove any page or element animations and any transitions that came in from PowerPoint. Expected: in Present mode, each slide shows fully on arrival and each click moves straight to the next slide (8 clicks from slide 1 to slide 9).

### Task 3: Speaker notes and transitions

**Interfaces:** Consumes the Task 1 JSON and the Task 2 design ID.

- [ ] **Step 1: Copy the notes.** For pages 1–9, call `edit-design` with `replace_speaker_notes` and the matching `notes` from Task 1. Show the owner, then commit.
- [ ] **Step 2: Verify the notes.** Run `read-design` and check that each page's notes start with `[0:00 - 0:20]` … and that the ▶ counts per page are 0,4,4,7,8,5,4,3,1.
- [ ] **Step 3: Set the transitions in the editor** (the transition icon between pages):

| Into page | Transition | Duration |
|---|---|---|
| 2–8 | Match and move | about 1.0 s |
| 9 | Dissolve | about 0.8 s |

Match pairs to aim for: 1→2 app preview ↔ produce photo · 2→3 the 3 discs and icons · 3→4 the 3 cards, discs and icons · 4→5 the 6 discs and icons · 5→6 the 3 stat cards ↔ 3 pills · 6→7 Sellers card ↔ plans panel. Canva decides what matches. **Where a pair doesn't glide, switch that gap to Dissolve** and note which gaps you switched for the hand-off.
- [ ] **Step 4: Verify in Present mode.** Each gap from 1→2 to 7→8 glides or dissolves smoothly with no popping, and 8→9 dissolves.

### Task 4: Click reveals, slides 1–3 and 9

How to set a reveal: select the element(s) (shift-click, or group the pieces revealed together) → **Animate** → effect → **Appear on click** on → drag into place in **Click Order**. Elements listed under "Arrives showing" get **no** animation. Effects: **Rise** for text, **Fade** for shapes and images, **Pan** from the left for cards in a row, **Wipe** from the left for arrows.

- [ ] **Step 1: Slide 1.** No clicks. Give it on-arrival animations (Appear on click **off**), in this order: logo (Fade) → tagline → title line 1 → line 2 → body line (Rise) → app preview (Pan from the right, short distance) → event line. If Canva can't stagger them, ask `help` how to stagger. If it really can't, let them all play together with the gentlest effect.
- [ ] **Step 2: Slide 2.** Arrives showing: eyebrow, headline, 3 mint discs and icons, photo. Clicks: ① row 1 heading + text ("At harvest, he sells…") ② row 2 ("can't tell if a price is fair") ③ row 3 ("doesn't know which seller to trust") ④ result line ("So the farmer earns less…").
- [ ] **Step 3: Slide 3.** Arrives showing: headline, 3 cards, 3 discs and icons. Clicks: ① analogy line ("Think Facebook Marketplace…") ② pillar 1 heading + text ("Fair prices") ③ pillar 2 ("Trust") ④ pillar 3 ("Local first").
- [ ] **Step 4: Slide 9.** On arrival: logo (Fade) → Tagalog line → English line (Rise). Click ①: "Thank you!" + contact line.
- [ ] **Step 5: Verify in Present mode.** Slides 1/2/3/9 take 0/4/4/1 clicks before advancing. Reveals come in the order above, the slide-1 intro and the slide-9 lines play by themselves, and Match and move pieces don't pop.

### Task 5: Click reveals, slides 4–5

- [ ] **Step 1: Slide 4.** Arrives showing: headline, 6 cards, discs and icons. Clicks ①–⑥: card 1 through card 6, heading + text each ("First, offers in chat" … "And sixth"). ⑦ language tag ("All of it works in English and Tagalog.").
- [ ] **Step 2: Slide 5.** Arrives showing: headline, 6 discs and icons. Clicks: ① label 1 ("A farmer posts a listing.") ② arrow 1 + label 2 ③ arrow 2 + label 3 ④ arrow 3 + label 4 ⑤ arrow 4 + label 5 ⑥ arrow 5 + label 6 ⑦ the 3 stat cards with numbers and labels, left to right ("It already covers all 98 barangays") ⑧ website frame, screenshot and note ("our company website is live too").
- [ ] **Step 3: Verify in Present mode.** Slide 4 takes 7 clicks and slide 5 takes 8, in the order above. Also run Review Focus 5: on slide 5, after 3 clicks press ←, then →. Nothing gets stuck hidden or doubled.

### Task 6: Click reveals, slides 6–8

- [ ] **Step 1: Slide 6.** Arrives showing: headline and the 3 pill shapes (without their text). Clicks: ① Sellers card, disc, icon, heading and list ("On one side,") ② Buyers card, same set ("On the other side,") ③ NOW text ④ arrow 1 + NEXT text ⑤ arrow 2 + LATER text.
- [ ] **Step 2: Slide 7.** Arrives showing: headline, plans panel with ₱49, "a month to start" and the preview note. Clicks: ① Farmer plans row ② Buyer plans row ③ 3-month bundles row ④ panel emphasis (Breathe or Pulse, once; "Small, fair prices…").
- [ ] **Step 3: Slide 8.** Arrives showing: headline and the 4 light card backgrounds. Clicks: ① SDG 1 **and** SDG 8 together, colored tile (Wipe from the top), then number, name and text ② SDG 2 ③ SDG 12.
- [ ] **Step 4: Verify in Present mode.** Slides 6/7/8 take 5/4/3 clicks, in the order above.

### Task 7: Full run and hand-off

- [ ] **Step 1: Full Present-mode run.** Go through the whole deck once from slide 1 and count the clicks: 36 reveals plus 8 slide advances = **44 clicks** to reach the end. Check slide by slide against `pitch/build/render/slide-N.png` that the final state of each slide matches.
- [ ] **Step 2: Hand off to the owner:** the design link, which slide gaps fell back to Dissolve, any font or position fixes made, and a request for one rehearsal click-through with `pitch/AniLink_Pitch_Script.md` open.
