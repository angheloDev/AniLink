/**
 * AniLink subscription plans. This file is the single source of truth for prices and limits;
 * the company website shows a display copy that a website test keeps in sync with it.
 *
 * Everyone without a plan is in preview mode (browse only). During the demo nothing is gated:
 * DEMO_UNLOCKED is the one switch to flip when enforcement is built.
 */

export type PlanId = 'starter' | 'pro' | 'suki' | 'business';
export type PlanRole = 'farmer' | 'buyer';
export type BillingPeriod = 'monthly' | 'quarterly';

export interface PlanFeature {
  /** i18n key under `pricing.features`. */
  key: string;
  /** Shown with a lock: this plan does not include it (the higher plan does). */
  locked?: boolean;
  /** Included, but not built yet. */
  soon?: boolean;
}

export interface Plan {
  id: PlanId;
  role: PlanRole;
  /** Pesos per month. */
  monthly: number;
  /** Pesos per 3 months. */
  quarterly: number;
  highlight?: boolean;
  /** null = unlimited; undefined = not applicable to this role. */
  limits: { activeListings?: number | null; ordersPerMonth?: number | null };
  features: PlanFeature[];
}

export const DEMO_UNLOCKED = true;

export const PLANS: Plan[] = [
  {
    id: 'starter',
    role: 'farmer',
    monthly: 100,
    quarterly: 249,
    limits: { activeListings: 10 },
    features: [
      { key: 'listings10' },
      { key: 'offersChat' },
      { key: 'ordersSell' },
      { key: 'basicDashboard' },
      { key: 'priceToday' },
      { key: 'verifiedBadge' },
      { key: 'boosts', locked: true },
      { key: 'insights', locked: true },
      { key: 'priceTrends', locked: true },
    ],
  },
  {
    id: 'pro',
    role: 'farmer',
    monthly: 199,
    quarterly: 499,
    highlight: true,
    limits: { activeListings: null },
    features: [
      { key: 'listingsUnlimited' },
      { key: 'offersChat' },
      { key: 'ordersSell' },
      { key: 'boosts' },
      { key: 'insights' },
      { key: 'priceTrends' },
      { key: 'verifiedBadge' },
      { key: 'proBadge' },
      { key: 'prioritySupport' },
    ],
  },
  {
    id: 'suki',
    role: 'buyer',
    monthly: 49,
    quarterly: 129,
    limits: { ordersPerMonth: 8 },
    features: [
      { key: 'orders8' },
      { key: 'offersChat' },
      { key: 'alerts3' },
      { key: 'priceToday' },
      { key: 'favoritesReviews' },
      { key: 'ordersUnlimited', locked: true },
      { key: 'purchaseReports', locked: true },
      { key: 'priceTrendsBuyer', locked: true },
    ],
  },
  {
    id: 'business',
    role: 'buyer',
    monthly: 399,
    quarterly: 999,
    highlight: true,
    limits: { ordersPerMonth: null },
    features: [
      { key: 'ordersUnlimited' },
      { key: 'offersChat' },
      { key: 'alertsUnlimited' },
      { key: 'purchaseReports' },
      { key: 'priceTrendsBuyer' },
      { key: 'favoritesReviews' },
      { key: 'bulkRequests', soon: true },
    ],
  },
];

export function plansFor(role: PlanRole): Plan[] {
  return PLANS.filter((p) => p.role === role);
}

export function priceFor(plan: Plan, period: BillingPeriod): number {
  return period === 'monthly' ? plan.monthly : plan.quarterly;
}

/** Pesos saved by paying for 3 months at once instead of 3 single months. */
export function quarterlySavings(plan: Plan): number {
  return plan.monthly * 3 - plan.quarterly;
}

/** Whole-percent saving of the 3-month price (rounded down, so the label never overstates it). */
export function savingsPercent(plan: Plan): number {
  return Math.floor((quarterlySavings(plan) / (plan.monthly * 3)) * 100);
}

/** The best saving among a role's plans, for the "3 months · save up to N%" toggle. */
export function maxSavingsPercent(role: PlanRole): number {
  return Math.max(...plansFor(role).map(savingsPercent));
}
