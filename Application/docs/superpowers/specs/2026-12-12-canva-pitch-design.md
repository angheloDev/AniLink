# Canva version of the pitch deck

Date: 2026-12-12 · Size: project · Status: approved by owner 2026-12-12

## Intent
The owner wants a second copy of the 5-minute AniLink final pitch, built in **Canva**. Content, layout and script timing must match the current PowerPoint deck (`pitch/AniLink_Pitch.pptx`, 9 slides). The animations should be better and more interactive than the PowerPoint version, while every reveal still lands on its words in the script.

This reverses the 2026-12-11 spec's "PowerPoint, not Canva" and "no Canva version". The PowerPoint deck stays as it is. The Canva deck is an **addition, not a replacement**.

## Decisions the owner made
- **Built in Canva**, in the owner's Canva account.
- **Same content and timing as the PowerPoint**: same 9 slides, same wording, same click points.
- **Better, more interactive animations** than the PowerPoint version.
- **Approach A:** import the `.pptx` into Canva, then Claude sets every animation and transition in the Canva editor by driving the owner's Chrome.

## Goals
- A Canva presentation, "AniLink Pitch (Canva)", that looks like the PowerPoint deck slide for slide.
- The **36 click reveals** sit exactly where the ▶ marks are in `pitch/build/content.js` (per slide: 0, 4, 4, 7, 8, 5, 4, 3, 1). The click map is the "Slide by slide" section of `2026-12-11-pitch-animations-design.md`. Reuse it as-is.
- Slide 1 plays its intro sequence on arrival with no clicks. Slide 9 plays its logo and lines on arrival, then one click shows "Thank you!".
- Smooth movement between slides with Canva's **Match and move** where the pieces match.
- Speaker notes on every page match the PowerPoint notes, with ▶ marks kept.

## Non-goals
- No changes to wording, the script, timings or the PowerPoint deck and its build.
- No video export, auto-advance timings or sound.

## Anti-goals (a failure even if it "works")
- A reveal that comes before or after the words it belongs to, or a slide whose click count is off.
- Effects slow enough to make the presenter wait: about 1 s at most per element.
- Flashy effects: bounce, spin, tumble, things flying in from off-screen, count-up numbers.
- A slide that looks visibly different from the PowerPoint: moved items, changed fonts, missing images.
- A slide that looks empty or confusing while the presenter is talking.

## Constraints
- **The Canva connector can't set animations, click order or transitions.** It can upload, read the design, edit text and positions, and set speaker notes. Every animation step goes through the Canva editor in Chrome (Claude in Chrome).
- Canva features to use, all on the owner's **free plan**: **Appear on click** (per element, under Animate → Presentation settings), **Click Order** (drag to reorder), the **Match and move** transition. Magic Animate is paid, so don't use it.
- Uploading the `.pptx` to any third-party host to get a public URL is not allowed. Import it through the Canva upload tool, or through Canva's own import in Chrome.
- PowerPoint animations and Morph probably won't survive the import. Plan to set every animation from scratch.
- `pitch/` is gitignored. The owner handles all version control; the builder runs no git writes.

## Approaches considered
1. **Import, then Claude animates through Chrome (picked).** Keeps the layout exactly, and the owner does no manual work. Cons: slow, many UI steps, and the editor UI may resist automation.
2. **Import, then the owner animates from a checklist.** Reliable for Claude, but about an hour of manual clicking for the owner. Rejected by the owner.
3. **Canva AI redesign from the script.** Breaks "exactly like the PowerPoint". Rejected.

## Motion language (Canva)
| Use | Canva effect | Notes |
|---|---|---|
| Slides 2–8 arrive | Match and move | Falls back to Dissolve where nothing matches |
| Slide 1 arrives | Dissolve | |
| Slide 9 arrives | Dissolve (slower) | |
| Headings and body text revealed | Rise (or Fade) | text appears with the click |
| Cards, discs, images revealed | Fade, or Pan for cards in a row | |
| Arrows and connectors (slides 5, 6) | Wipe, left to right | |
| Slide 7 last-line emphasis | Breathe or Pulse, once | |
| Slide 1 intro, slide 9 logo and lines | On-arrival animations (no click), staggered by order | |

The "more interactive" upgrade over PowerPoint comes from directional entrances (Pan/Wipe following reading order) and Match and move. Speed stays brisk.

**Rule from the PowerPoint spec still holds:** anything that glides in through Match and move is visible when the slide lands. Only pieces that aren't carried over get Appear on click.

## Match and move pairs (aim for)
Same as the Morph pairs in the 2026-12-11 spec: 1→2 hero image, 2→3 discs 1–3, 3→4 cards and discs 1–3, 4→5 discs 1–6, 5→6 stats ↔ pills, 6→7 Sellers card ↔ plans panel. Canva decides what counts as a "match", and imported shapes may not be recognized. Where a pair doesn't glide, accept Dissolve for that transition and say so in the hand-off.

## Verification
- After import, compare each Canva page with the PowerPoint render in `pitch/build/render/` (fonts, positions, images). Fix drift with the connector's edit tools.
- In Canva's Present mode, click through every slide and confirm each slide's click count matches the per-slide list above, and that reveals come in script order.
- Owner's check: one rehearsal click-through in Canva Present mode.

## Left to the builder
- Import route: the Canva upload tool, or the import from Canva's home page in Chrome, whichever gives a cleaner result.
- Exact Canva effect per item, within the motion language above.
- Whether to group pieces (for example, a heading plus its text) so one click reveals them together. Grouping is fine and makes Click Order simpler.
- Fixing small font or position drift after import.

## Builder's calls (made while writing this)
- The design is named "AniLink Pitch (Canva)". Speaker notes are copied from the PowerPoint notes (built from `content.js`) with the connector's speaker-notes tool.
- If Chrome automation stalls on a step after 2–3 tries, stop and ask the owner rather than forcing it.
