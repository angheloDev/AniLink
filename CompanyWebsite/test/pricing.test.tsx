import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { Pricing } from '../src/components/Pricing';
import { en } from '../src/content/en';
import { PLANS } from '../src/content/plans';
import { renderWithProviders } from './utils';

const root = resolve(import.meta.dirname, '..');
const appPlans = readFileSync(resolve(root, '../Application/mobile/src/lib/plans.ts'), 'utf8');

/** Pulls one plan's numbers out of the app's plans.ts source (the app owns the plans). */
function appPlan(id: string) {
  const body = appPlans.match(new RegExp(`id: '${id}',([\\s\\S]*?)features:`))?.[1] ?? '';
  const num = (field: string) => {
    const m = body.match(new RegExp(`${field}: (\\d+|null)`));
    return m ? (m[1] === 'null' ? null : Number(m[1])) : undefined;
  };
  const features = (appPlans.split(`id: '${id}',`)[1] ?? '').split(/\n  \},/)[0];
  return {
    role: body.match(/role: '(\w+)'/)?.[1],
    monthly: num('monthly'),
    quarterly: num('quarterly'),
    activeListings: num('activeListings'),
    ordersPerMonth: num('ordersPerMonth'),
    featureKeys: [...features.matchAll(/key: '(\w+)'/g)].map((m) => m[1]),
  };
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = 'dark';
});

describe('plans stay in sync with the app', () => {
  it('the app defines the same four plans', () => {
    expect([...appPlans.matchAll(/^\s+id: '(\w+)',$/gm)].map((m) => m[1])).toEqual(PLANS.map((p) => p.id));
  });

  for (const plan of PLANS) {
    it(`${plan.id}: same role, prices, limits and features as the app`, () => {
      const app = appPlan(plan.id);
      expect(app.role).toBe(plan.role);
      expect(app.monthly).toBe(plan.monthly);
      expect(app.quarterly).toBe(plan.quarterly);
      expect(app.activeListings).toBe(plan.limits.activeListings);
      expect(app.ordersPerMonth).toBe(plan.limits.ordersPerMonth);
      expect(app.featureKeys).toEqual(plan.features.map((f) => f.key));
    });
  }
});

describe('Pricing section', () => {
  it('shows the farmer plans first, with the unlocked notice and preview mode', () => {
    renderWithProviders(<Pricing />);
    expect(screen.getByRole('heading', { name: 'Starter' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Suki' })).toBeNull();
    expect(screen.getByTestId('pricing-unlocked')).toHaveTextContent(en['pricing.unlocked']);
    expect(screen.getByText(en['pricing.preview.title'])).toBeInTheDocument();
  });

  it('switches to the buyer plans', async () => {
    renderWithProviders(<Pricing />);
    await userEvent.setup().click(screen.getByRole('button', { name: /^For buyers/ }));
    expect(screen.getByRole('heading', { name: 'Suki' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Business' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^For buyers/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^For buyers/ })).toHaveTextContent('Suki · Business');
    expect(screen.getByTestId('pricing-showing')).toHaveTextContent('Showing Suki · Business, billed monthly');
  });

  it('shows 3-month prices and the saving', async () => {
    renderWithProviders(<Pricing />);
    expect(screen.getByTestId('price-starter')).toHaveTextContent('₱100');
    expect(screen.getByTestId('price-pro')).toHaveTextContent('₱199');
    await userEvent.setup().click(screen.getByRole('button', { name: /^3 months/ }));
    expect(screen.getByTestId('price-starter')).toHaveTextContent('₱249');
    expect(screen.getByTestId('price-pro')).toHaveTextContent('₱499');
    expect(screen.getByText('Save ₱51 vs paying monthly')).toBeInTheDocument();
    expect(screen.getByText('Save ₱98 vs paying monthly')).toBeInTheDocument();
  });

  it('marks what a plan lacks with a lock, and sends people to the app to subscribe', () => {
    const { container } = renderWithProviders(<Pricing />);
    const starter = container.querySelector('[data-plan="starter"]') as HTMLElement;
    expect(within(starter).getAllByLabelText(en['pricing.notIncluded']).length).toBe(3);
    expect(within(starter).getByRole('link', { name: 'Get the app for Starter' })).toHaveAttribute('href', '#download');
  });
});
