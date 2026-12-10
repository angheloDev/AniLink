# Starter plan: ₱99 → ₱100 a month

Date: 2026-12-11 · Size: small change · Status: approved

## Intent
Starter (the farmer plan) moves from ₱99 to ₱100 a month to match the payment provider's amounts.

## Goals / non-goals
- **Goal:** Starter monthly price is ₱100 everywhere it's shown (mobile app, company website, pricing spec).
- **Non-goals:** No change to the ₱249 3-month price, features, limits, other plans, or layout.
- **Anti-goal:** A blanket find-and-replace of "99", which would also hit ₱199, ₱999, colors and radii.

## Approaches
- **Edit the source of truth (picked):** Prices live in `Application/mobile/src/lib/plans.ts`, with a display copy in `CompanyWebsite/src/content/plans.ts` that a website test keeps in sync. Every screen reads from those, so changing the number there is enough.
- **Search-and-replace across the repo:** rejected, because it would catch unrelated 99s (see anti-goal).

## Changes
1. `Application/mobile/src/lib/plans.ts`: Starter `monthly: 99` → `100`.
2. `CompanyWebsite/src/content/plans.ts`: same change.
3. `Application/mobile/__tests__/plans.test.ts`: Starter prices expect `[100, 249]`. Farmer `maxSavingsPercent` expects 17. Pro's own `savingsPercent` stays 16.
4. `Application/docs/superpowers/specs/2026-12-09-pricing-design.md`: the two ₱99 mentions become ₱100.

## Side effect (accepted)
Savings are calculated from the monthly price. With ₱249 unchanged, the Starter saving becomes ₱300 − ₱249 = ₱51 (17%, was ₱48 / 16%). The farmer toggle now reads "save up to 17%". *Builder's call, accepted by owner:* it's still accurate.

## Open for the owner
Confirm the payment provider accepts ₱249 for the 3-month Starter plan. If not, that's a separate change.

## Verification
The mobile and website test suites pass, and the Starter card shows "₱100".

## Version control
The owner stages and commits everything. The builder does not run git writes.
