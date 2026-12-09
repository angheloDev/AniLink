import { ArrowDown, CalendarDays, CalendarRange, Check, Eye, Lock, ShoppingBasket, Sparkles, Sprout } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { plansFor, maxSavingsPercent, priceFor, quarterlySavings, type BillingPeriod, type Plan, type PlanRole } from '../content/plans';
import { formatPeso } from '../lib/format';
import { useI18n } from '../lib/i18n';
import { Eyebrow } from './Eyebrow';
import { Reveal } from './Reveal';

/** Plans for farmers and buyers. Display only: people subscribe in the app, so the buttons lead to the download band. */
export function Pricing() {
  const { t } = useI18n();
  const [role, setRole] = useState<PlanRole>('farmer');
  const [period, setPeriod] = useState<BillingPeriod>('monthly');

  const planNames = (r: PlanRole) => plansFor(r).map((p) => t(`pricing.plan.${p.id}.name`)).join(' · ');

  return (
    <section id="pricing" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div>
          <Eyebrow>{t('pricing.eyebrow')}</Eyebrow>
          <Reveal as="h2" delay={90} className="mb-0 mt-5 font-display text-4xl leading-[1.05] tracking-tight text-headline sm:text-5xl lg:text-6xl">
            {t('pricing.title')}
          </Reveal>
          <p className="mb-0 mt-5 max-w-xl text-base leading-relaxed text-muted">{t('pricing.blurb')}</p>
        </div>

        <p data-testid="pricing-unlocked" className="mb-0 mt-10 flex items-center gap-3 rounded-2xl bg-sun px-5 py-3 text-sm font-semibold text-[#1F1E1B]">
          <Sparkles size={18} aria-hidden className="shrink-0" />
          {t('pricing.unlocked')}
        </p>

        {/* The two choices sit right on top of the cards they change, and each option names what it shows. */}
        <div className="mt-6 grid gap-4 rounded-3xl border border-border bg-card p-3 sm:p-4 lg:grid-cols-2">
          <Segmented id="pricing-role" label={t('pricing.roleLabel')}>
            <SegmentButton
              pressed={role === 'farmer'}
              onClick={() => setRole('farmer')}
              icon={<Sprout size={20} aria-hidden />}
              title={t('pricing.forFarmers')}
              hint={planNames('farmer')}
            />
            <SegmentButton
              pressed={role === 'buyer'}
              onClick={() => setRole('buyer')}
              icon={<ShoppingBasket size={20} aria-hidden />}
              title={t('pricing.forBuyers')}
              hint={planNames('buyer')}
            />
          </Segmented>
          <Segmented id="pricing-period" label={t('pricing.periodLabel')}>
            <SegmentButton
              pressed={period === 'monthly'}
              onClick={() => setPeriod('monthly')}
              icon={<CalendarDays size={20} aria-hidden />}
              title={t('pricing.monthly')}
              hint={t('pricing.monthlyHint')}
            />
            <SegmentButton
              pressed={period === 'quarterly'}
              onClick={() => setPeriod('quarterly')}
              icon={<CalendarRange size={20} aria-hidden />}
              title={t('pricing.quarterly')}
              hint={t('pricing.quarterlyHint')}
              badge={t('pricing.saveUpTo', { pct: maxSavingsPercent(role) })}
            />
          </Segmented>
        </div>

        <p data-testid="pricing-showing" aria-live="polite" className="mb-0 mt-4 flex items-center gap-2 px-1 text-sm text-muted">
          <ArrowDown size={16} aria-hidden className="shrink-0 text-eyebrow" />
          {t('pricing.showing', {
            plans: planNames(role),
            period: period === 'monthly' ? t('pricing.billedMonthly') : t('pricing.billedQuarterly'),
          })}
        </p>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {plansFor(role).map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} period={period} delay={i * 90} />
          ))}
        </div>

        <div className="mt-6 grid gap-4 rounded-2xl border border-dashed border-border p-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-card text-muted">
            <Eye size={20} />
          </span>
          <div>
            <h3 className="m-0 text-lg font-semibold text-text">{t('pricing.preview.title')}</h3>
            <p className="m-0 mt-1 text-sm leading-relaxed text-muted">{t('pricing.preview.body')}</p>
          </div>
        </div>
        <p className="mb-0 mt-4 text-center text-sm text-muted">{t('pricing.roleNote')}</p>
      </div>
    </section>
  );
}

function Segmented({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <p id={`${id}-label`} className="m-0 mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted">
        {label}
      </p>
      <div role="group" aria-labelledby={`${id}-label`} className="grid grid-cols-2 gap-1 rounded-2xl bg-bg p-1">
        {children}
      </div>
    </div>
  );
}

function SegmentButton({
  pressed,
  onClick,
  icon,
  title,
  hint,
  badge,
}: {
  pressed: boolean;
  onClick: () => void;
  icon: ReactNode;
  title: string;
  hint: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex min-h-16 items-center gap-3 rounded-xl px-3 py-2.5 text-left transition sm:px-4 ${
        pressed ? 'bg-primary text-primary-text shadow-sm' : 'text-text hover:bg-surface'
      }`}
    >
      <span className={`hidden shrink-0 sm:block ${pressed ? '' : 'text-eyebrow'}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
          {title}
          {badge ? <span className="rounded-full bg-sun px-2 py-0.5 text-[11px] font-semibold text-[#1F1E1B]">{badge}</span> : null}
        </span>
        <span className={`mt-0.5 block text-xs ${pressed ? 'opacity-80' : 'text-muted'}`}>{hint}</span>
      </span>
    </button>
  );
}

function PlanCard({ plan, period, delay }: { plan: Plan; period: BillingPeriod; delay: number }) {
  const { t } = useI18n();
  const green = plan.highlight;
  return (
    <Reveal
      as="article"
      delay={delay}
      data-plan={plan.id}
      aria-labelledby={`plan-${plan.id}-name`}
      className={`flex flex-col rounded-2xl border p-7 sm:p-8 ${green ? 'on-green border-eyebrow/40 bg-section-green' : 'border-border bg-card'}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 id={`plan-${plan.id}-name`} className="m-0 font-display text-3xl text-headline">
              {t(`pricing.plan.${plan.id}.name`)}
            </h3>
            {green ? <span className="rounded-full bg-sun px-3 py-1 text-xs font-semibold text-[#1F1E1B]">{t('pricing.bestValue')}</span> : null}
          </div>
          <p className="m-0 mt-1 text-sm text-muted">{t(`pricing.plan.${plan.id}.for`)}</p>
        </div>
        <p className="m-0 shrink-0 whitespace-nowrap text-right">
          <span data-testid={`price-${plan.id}`} className="block text-3xl font-semibold text-headline">
            {formatPeso(priceFor(plan, period))}
          </span>
          <span className="text-sm text-muted">{period === 'monthly' ? t('pricing.perMonth') : t('pricing.perQuarter')}</span>
        </p>
      </div>
      {period === 'quarterly' ? (
        <p className="mb-0 mt-4 self-start rounded-full bg-eyebrow/15 px-3 py-1 text-xs font-semibold text-eyebrow">
          {t('pricing.save', { amount: formatPeso(quarterlySavings(plan)) })}
        </p>
      ) : null}
      <ul className="m-0 mt-6 flex flex-1 list-none flex-col gap-3 p-0">
        {plan.features.map((f) => (
          <li key={f.key} className={`flex items-start gap-3 text-sm leading-relaxed ${f.locked ? 'text-muted' : 'text-text'}`}>
            {f.locked ? (
              <Lock size={16} className="mt-0.5 shrink-0" aria-label={t('pricing.notIncluded')} />
            ) : (
              <Check size={16} className="mt-0.5 shrink-0 text-eyebrow" aria-hidden />
            )}
            <span className="flex-1">{t(`pricing.f.${f.key}`)}</span>
            {f.soon ? <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted">{t('pricing.comingSoon')}</span> : null}
          </li>
        ))}
      </ul>
      <a
        href="#download"
        className={`mt-8 inline-flex min-h-11 items-center justify-center rounded-full px-6 text-sm font-semibold transition hover:brightness-110 ${
          green ? 'bg-headline text-deep-green' :'border border-border text-text hover:border-eyebrow'
        }`}
      >
        {t('pricing.cta', { plan: t(`pricing.plan.${plan.id}.name`) })}
      </a>
    </Reveal>
  );
}
