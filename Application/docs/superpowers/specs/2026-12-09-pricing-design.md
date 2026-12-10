# AniLink Pricing — design

## Why
AniLink had no business model in the product: no plans, tiers or limits. The pitch said "₱0 to join and list". The owner wants paid plans that work for the pitch demo now **and** for the real launch. Nobody uses AniLink for free. Anyone without a plan, farmer or buyer, is in **preview mode** (browse only) until they subscribe. For the demo, **nothing is actually locked**. The pricing pages only show the model.

## Plans
The app owns this data in `Application/mobile/src/lib/plans.ts`.

| Plan | For | Monthly | 3 months | Limit | Highlights |
|---|---|---|---|---|---|
| Starter | Small farmers | ₱100 | ₱249 | 10 active listings | Offers, chat, orders, basic dashboard, today's Price Guide, verified badge |
| Pro ★ | Bigger farmers | ₱199 | ₱499 | Unlimited listings | 2 featured boosts/month, full insights, 8-week trends and price alerts, Pro badge, priority support |
| Suki | Casual buyers | ₱49 | ₱129 | 8 orders/month | Offers, chat, 3 harvest alerts, today's Price Guide, favorites and reviews |
| Business ★ | Restaurants, resellers | ₱399 | ₱999 | Unlimited orders (wholesale) | Unlimited alerts, purchase reports, 8-week trends, bulk requests (coming soon) |

- **Preview mode (no plan):** browse listings, seller profiles and prices. Offers, chat, ordering and publishing are locked.
- **The buyer limit counts orders per month.** This works across mixed units (kg, piece, tali, sack).
- **One plan per role.** Someone using both farmer and buyer mode needs a plan for each.
- **The 3-month saving is computed and rounded down.** The labels say "save up to 17%" for farmers and "save up to 16%" for buyers.

## Decisions and why
- **No free listings.** The owner was worried about multi-account abuse. Starter at ₱100 (was ₱99, changed 2026-12-11 to match the payment provider) replaces a free tier as the cheap way in.
- **No per-order service fee.** Subscriptions are the one revenue story, so nobody is charged twice. Featured listings became a Pro perk instead of a separate purchase.
- **"Choose plan" is display only** for the demo. The app shows "Subscriptions open soon". On the website, the buttons lead to the download section, because subscribing happens only in the app.
- **The website keeps a display copy** of the plans (`CompanyWebsite/src/content/plans.ts`). `CompanyWebsite/test/pricing.test.tsx` reads the app's file and fails if prices, limits or feature lists drift apart. The website deploys on its own, so importing across projects was rejected. A server `/api/plans` endpoint was rejected too: it isn't needed for a display-only screen and would break demos when the server is offline.
- **Website wording:** the website presents AniLink as live, so its notice says "Every feature is unlocked for now. Plans take effect once subscriptions open in the app." instead of "demo mode". The app banner says "Demo mode".

## Where it lives
- **App:**
  - `src/app/pricing.tsx`: the screen, opened from Profile → "Plans & pricing" (`row-pricing`).
  - `src/lib/plans.ts`: the plan data and helpers, plus `DEMO_UNLOCKED`.
  - The `pricing.*` i18n keys, in English and Tagalog.
- **Website:**
  - `src/components/Pricing.tsx`: the `#pricing` section, placed after "How it works", with a nav and footer link.
  - The `pricing.*` copy, in English and Tagalog.
- **Pitch (local, git-ignored):**
  - Slide 7 and its speaker script are rewritten in `pitch/build/build-deck.js` and `content.js`.
  - The deck needs `NODE_PATH=pitch/build/node_modules` to build.

## Later (out of scope)
These are not built yet:
- Enforcing the limits: the listing cap in `server/src/routes/listings.ts`, order counting, and preview gating.
- A `plan` field on `User`.
- Real payments.
- Featured-boost ranking in search.

`DEMO_UNLOCKED` and `limits` in `plans.ts` are the hooks for that work.
