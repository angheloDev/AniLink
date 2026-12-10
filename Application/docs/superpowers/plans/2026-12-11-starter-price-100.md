# Starter ₱100 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Change the Starter farmer plan from ₱99 to ₱100 a month in the mobile app, company website and pricing spec, and leave everything else unchanged.

**Architecture:** Prices come from `Application/mobile/src/lib/plans.ts`. The website keeps a display copy in `CompanyWebsite/src/content/plans.ts`, and a website test checks that the two match. Change the number in both places. Every screen and every savings calculation reads from them.

**Tech Stack:** React Native + Jest (mobile), React + Vitest (website).

**Spec:** `Application/docs/superpowers/specs/2026-12-11-starter-price-100-design.md`

## Global Constraints

- Starter `monthly` = `100`. Starter `quarterly` stays `249`.
- Leave every other plan, feature, limit and layout as it is.
- Don't find-and-replace "99" across files. Only Starter's `monthly` changes.
- **No git writes.** The owner stages and commits. This plan has no commit steps.

## Review Focus

- Starter monthly card shows "₱100" in the app and on the website. Pinned in Task 1, steps 1 and 1b.
- Starter 3-month card still shows "₱249" and now reads "Save ₱51 vs paying monthly" (was ₱48). Pinned in Task 1, steps 1 and 1b.
- Farmer "save up to" percent becomes 17%, and Pro's own percent stays 16%. Pinned in Task 1, step 1.
- The app and website plans files stay in sync. The existing website test `starter: same role, prices…` covers this.

---

### Task 1: Starter monthly price ₱99 → ₱100

**Files:**
- Modify: `Application/mobile/src/lib/plans.ts:41`
- Modify: `CompanyWebsite/src/content/plans.ts:54`
- Modify: `Application/docs/superpowers/specs/2026-12-09-pricing-design.md:11,22`
- Test: `Application/mobile/__tests__/plans.test.ts`
- Test: `Application/mobile/__tests__/pricing.test.tsx`
- Test: `CompanyWebsite/test/pricing.test.tsx`

**Interfaces:** No new interfaces. Uses the existing `PLANS`, `savingsPercent(plan)`, `maxSavingsPercent(role)`, `quarterlySavings(plan)` and the `price-<id>` testIDs.

- [ ] **Step 1: Update the mobile tests to expect the new price**

In `plans.test.ts`:
- In `carries the agreed prices`, change the Starter row to `.toEqual([100, 249])`.
- In `never overstates the saving`, change `maxSavingsPercent('farmer')` to `.toBe(17)` with the comment `// Starter 51 / 300 = 17%`. Keep `savingsPercent(byId('pro'))` at `16`, and add `expect(savingsPercent(byId('starter'))).toBe(17);`
- Add `expect(quarterlySavings(byId('starter'))).toBe(51);` to the same test.

In `pricing.test.tsx`, add this to `shows 3-month prices and the saving when the period changes`. Starter's monthly assertion goes before the period press and the others go after:
```ts
expect(screen.getByTestId('price-starter')).toHaveTextContent('₱100');   // before pressing period-quarterly
expect(screen.getByTestId('price-starter')).toHaveTextContent('₱249');   // after
expect(screen.getByText('Save ₱51 vs paying monthly')).toBeTruthy();     // after
```

- [ ] **Step 1b: Update the website test the same way**

In `CompanyWebsite/test/pricing.test.tsx`, in `shows 3-month prices and the saving`, add Starter assertions that mirror the mobile ones: `price-starter` shows `₱100` before the toggle, then `₱249` and the text `Save ₱51 vs paying monthly` after it.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `cd Application/mobile && npx jest __tests__/plans.test.ts __tests__/pricing.test.tsx`
Expected: FAIL. Starter shows 99, the saving is 48 and the percent is 16.

Run: `cd CompanyWebsite && npx vitest run test/pricing.test.tsx`
Expected: FAIL. `price-starter` shows ₱99.

- [ ] **Step 3: Change the price**

Set `monthly: 99` to `monthly: 100` in the `starter` entry of both `Application/mobile/src/lib/plans.ts` and `CompanyWebsite/src/content/plans.ts`. Don't touch anything else.

- [ ] **Step 4: Run the tests and confirm they pass**

Run the two commands from step 2. Expected: PASS, and the sync test `starter: same role, prices, limits and features as the app` passes too.

- [ ] **Step 5: Update the pricing spec doc**

In `Application/docs/superpowers/specs/2026-12-09-pricing-design.md`, change Starter's row on line 11 from `₱99` to `₱100`. On line 22, change "Starter at ₱99" to "Starter at ₱100". Leave the ₱199, ₱399 and ₱999 values alone.

- [ ] **Step 6: Run both full suites**

Run: `cd Application/mobile && npm test`. Expected: all pass.
Run: `cd CompanyWebsite && npm test`. Expected: all pass.

- [ ] **Step 7: Hand off to the owner (no git)**

List the changed files for the owner to stage and commit: the two `plans.ts` files, the three test files, the 2026-12-09 pricing spec, this plan and the 2026-12-11 design doc.
