/**
 * Display copy of AniLink's plans for the Pricing section. The app owns the plans
 * (Application/mobile/src/lib/plans.ts) and is the only place people subscribe;
 * test/pricing.test.tsx fails if any price or limit here drifts from the app.
 */

export type PlanId = 'starter' | 'pro' | 'suki' | 'business';
export type PlanRole = 'farmer' | 'buyer';
export type BillingPeriod = 'monthly' | 'quarterly';

export type FeatureKey =
  | 'listings10'
  | 'listingsUnlimited'
  | 'offersChat'
  | 'ordersSell'
  | 'basicDashboard'
  | 'priceToday'
  | 'verifiedBadge'
  | 'boosts'
  | 'insights'
  | 'priceTrends'
  | 'proBadge'
  | 'prioritySupport'
  | 'orders8'
  | 'ordersUnlimited'
  | 'alerts3'
  | 'alertsUnlimited'
  | 'favoritesReviews'
  | 'purchaseReports'
  | 'priceTrendsBuyer'
  | 'bulkRequests';

export interface PlanFeature {
  key: FeatureKey;
  locked?: boolean;
  soon?: boolean;
}

export interface Plan {
  id: PlanId;
  role: PlanRole;
  monthly: number;
  quarterly: number;
  highlight?: boolean;
  /** null = unlimited. */
  limits: { activeListings?: number | null; ordersPerMonth?: number | null };
  features: PlanFeature[];
}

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

export const plansFor = (role: PlanRole) => PLANS.filter((p) => p.role === role);
export const priceFor = (plan: Plan, period: BillingPeriod) => (period === 'monthly' ? plan.monthly : plan.quarterly);
export const quarterlySavings = (plan: Plan) => plan.monthly * 3 - plan.quarterly;
/** Rounded down so the label never overstates the saving. */
export const savingsPercent = (plan: Plan) => Math.floor((quarterlySavings(plan) / (plan.monthly * 3)) * 100);
export const maxSavingsPercent = (role: PlanRole) => Math.max(...plansFor(role).map(savingsPercent));
