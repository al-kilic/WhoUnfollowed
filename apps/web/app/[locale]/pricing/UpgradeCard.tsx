'use client';

import { FIRST_MONTH_PRICE_USD, perMonth, PRO_AI_PRICE_USD, PRO_AI_YEARLY_SAVE_PCT, type ProAiInterval } from '@/lib/pricing';
import { Ic } from '@/components/home/icons';
import type { PricingContent } from './content';
import { fillTemplate } from './fill';

const ICON = { left: 'minus', radar: 'chart', coach: 'comment', check: 'gauge', plan: 'cal', remind: 'bell', keep: 'redo' } as const;

// The one thing this page sells. `mode` says who is looking: someone who can
// buy, a Pro AI subscriber, a Lifetime member, or anyone while payments are off.
export type CardMode = 'buy' | 'subscriber' | 'lifetime' | 'beta';

export function UpgradeCard({ c, mode, billing, onBilling, busy, error, signedIn, firstMonth, onBuy, onManage }: {
  c: PricingContent; mode: CardMode; billing: ProAiInterval; onBilling: (b: ProAiInterval) => void;
  busy: boolean; error: string | null; signedIn: boolean; firstMonth: boolean; onBuy: () => void; onManage: () => void;
}) {
  const t = c.card;
  const monthlyUsd = `$${PRO_AI_PRICE_USD.monthly}`;
  // What is paid today for each plan.
  const today = { yearly: PRO_AI_PRICE_USD.yearly, monthly: firstMonth ? FIRST_MONTH_PRICE_USD : PRO_AI_PRICE_USD.monthly };
  const options = [
    { id: 'yearly', name: t.yearly, note: fillTemplate(t.yearlyNote, { price: `$${perMonth(PRO_AI_PRICE_USD.yearly)}` }), per: t.perYear },
    { id: 'monthly', name: t.monthly, note: firstMonth ? fillTemplate(c.first.option, { price: monthlyUsd }) : t.monthlyNote, per: firstMonth ? '' : t.perMonth },
  ] as const;
  const label = mode === 'subscriber' ? c.manageBilling
    : mode === 'beta' ? (signedIn ? c.ctaGoToDashboard : c.ctaTryProFree)
    : fillTemplate(t.cta, { price: `$${today[billing]}` });
  const note = mode === 'subscriber' ? c.subscriberNote : mode === 'beta' ? c.betaNote : firstMonth && billing === 'monthly' ? fillTemplate(c.first.note, { price: monthlyUsd }) : t.note;
  return (
    <div className="pu-card" id="plans">
      <h2 className="pu-name">{mode === 'subscriber' || mode === 'lifetime' ? 'Pro AI' : t.title} <span>{t.beta}</span></h2>
      {(mode === 'buy' || mode === 'beta') && (
        <div className="pu-pick" role="radiogroup" aria-label={t.payLabel}>
          {options.map((o) => (
            <label key={o.id}>
              <input type="radio" name="billing" value={o.id} checked={billing === o.id} onChange={() => onBilling(o.id)} />
              <span className="pu-dot" aria-hidden="true" />
              <span className="pu-opt">{o.name}{o.id === 'yearly' && <i>{fillTemplate(t.save, { pct: PRO_AI_YEARLY_SAVE_PCT })}</i>}<small>{o.note}</small></span>
              <strong>${today[o.id]} <small>{o.per}</small></strong>
            </label>
          ))}
        </div>
      )}
      {error && <p className="pr-err" role="alert">{error}</p>}
      {mode === 'lifetime' ? <p className="pu-member">{c.memberNote}</p> : (
        <>
          <button type="button" className="btn pu-btn" id="pu-buy" disabled={busy} onClick={mode === 'subscriber' ? onManage : onBuy}>{busy ? c.redirecting : label}</button>
          <p className="pu-note">{note}</p>
        </>
      )}
      <ul className="pu-get">
        {t.get.map((g) => <li key={g.kind}><Ic n={ICON[g.kind]} s={20} />{g.h}</li>)}
      </ul>
      <a className="pu-see" href="#features">{c.seeFeatures}</a>
    </div>
  );
}
