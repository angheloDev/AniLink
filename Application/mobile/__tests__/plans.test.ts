import { en } from '../src/i18n/en';
import { DEMO_UNLOCKED, maxSavingsPercent, PLANS, plansFor, priceFor, quarterlySavings, savingsPercent } from '../src/lib/plans';

const byId = (id: string) => PLANS.find((p) => p.id === id)!;

describe('plans', () => {
  it('has two farmer plans and two buyer plans', () => {
    expect(plansFor('farmer').map((p) => p.id)).toEqual(['starter', 'pro']);
    expect(plansFor('buyer').map((p) => p.id)).toEqual(['suki', 'business']);
  });

  it('carries the agreed prices', () => {
    expect([byId('starter').monthly, byId('starter').quarterly]).toEqual([100, 249]);
    expect([byId('pro').monthly, byId('pro').quarterly]).toEqual([199, 499]);
    expect([byId('suki').monthly, byId('suki').quarterly]).toEqual([49, 129]);
    expect([byId('business').monthly, byId('business').quarterly]).toEqual([399, 999]);
  });

  it('caps Starter at 10 active listings and Suki at 8 orders a month; Pro and Business are unlimited', () => {
    expect(byId('starter').limits.activeListings).toBe(10);
    expect(byId('pro').limits.activeListings).toBeNull();
    expect(byId('suki').limits.ordersPerMonth).toBe(8);
    expect(byId('business').limits.ordersPerMonth).toBeNull();
  });

  it('makes every 3-month price cheaper than three single months', () => {
    for (const p of PLANS) {
      expect(p.quarterly).toBeLessThan(p.monthly * 3);
      expect(quarterlySavings(p)).toBeGreaterThan(0);
    }
  });

  it('never overstates the saving', () => {
    expect(savingsPercent(byId('pro'))).toBe(16); // 98 / 597 = 16.4%
    expect(quarterlySavings(byId('starter'))).toBe(51);
    expect(savingsPercent(byId('starter'))).toBe(17); // 51 / 300 = 17%
    expect(maxSavingsPercent('farmer')).toBe(17); // Starter 51 / 300 = 17%
    expect(maxSavingsPercent('buyer')).toBe(16); // Business 198 / 1197 = 16.5%
  });

  it('picks the price for the billing period', () => {
    expect(priceFor(byId('pro'), 'monthly')).toBe(199);
    expect(priceFor(byId('pro'), 'quarterly')).toBe(499);
  });

  it('has an English label for every plan and feature', () => {
    const features = en.pricing.features as Record<string, string>;
    const plans = en.pricing.plans as Record<string, { name: string; for: string }>;
    for (const p of PLANS) {
      expect(plans[p.id]?.name).toBeTruthy();
      for (const f of p.features) expect(features[f.key]).toBeTruthy();
    }
  });

  it('keeps everything unlocked for the demo', () => {
    expect(DEMO_UNLOCKED).toBe(true);
  });
});
