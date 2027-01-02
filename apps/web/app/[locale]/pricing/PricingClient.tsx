'use client';

import { useState } from 'react';
import { getPathname, Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { FIRST_MONTH_PRICE_USD, PRO_AI_PRICE_USD, PRO_AI_YEARLY_SAVE_PCT, type ProAiInterval } from '@/lib/pricing';
import { startCheckout } from '@/lib/checkoutClient';
import { openBillingPortal } from '@/lib/billingPortalClient';
import { track } from '@/lib/analytics';
import { getStudioContent } from '@/components/studio/studio.content';
import { getYouContent } from '@/components/studio/you/you.content';
import type { PricingContent } from './content';
import type { PricingFaqItem } from './faq';
import { fillTemplate } from './fill';
import { FollowerOrbit } from './FollowerOrbit';
import { UpgradeCard, type CardMode } from './UpgradeCard';
import { PricingExamples } from './PricingExamples';
import { PricingCompare } from './PricingCompare';
import { PricingFaq } from './PricingMore';
import { PricingSticky } from './PricingSticky';

interface Props {
  userEmail: string | null;
  paymentsEnabled: boolean;
  // A Pro AI subscriber: Manage billing instead of the buy button.
  isSubscriber?: boolean;
  // Had an account before the offer: the first month is $4.99 (lib/firstMonth.ts).
  firstMonth?: boolean;
  // Opened from a link that quoted the monthly price.
  monthlyFirst?: boolean;
  // Old one-time Pro unlock still running: show the upgrade note.
  isLegacyPro?: boolean;
  // Lifetime is no longer sold; people who own it see a note, not a buy button.
  isLifetimeMember?: boolean;
  content: PricingContent;
  faq: PricingFaqItem[];
  locale: AppLocale;
}

// /pricing (Jan 2027): one product, Pro AI, sold as the upgrade from the free
// check. Every block fits one window (e2e/pricing.spec.ts measures it). Prices
// come from lib/pricing.ts.
export function PricingClient({ userEmail, paymentsEnabled, isSubscriber = false, firstMonth = false, monthlyFirst = false, isLegacyPro = false, isLifetimeMember = false, content: c, faq, locale }: Props) {
  const [billing, setBilling] = useState<ProAiInterval>(firstMonth || monthlyFirst ? 'monthly' : 'yearly');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mode: CardMode = isSubscriber ? 'subscriber' : isLifetimeMember ? 'lifetime' : paymentsEnabled ? 'buy' : 'beta';

  async function go(start: () => Promise<boolean>) {
    setBusy(true); setError(null);
    if (!(await start())) { setError(c.errorGeneric); setBusy(false); }
  }
  function buy() {
    if (!paymentsEnabled) { window.location.href = getPathname({ href: userEmail ? '/app' : '/signup', locale }); return; }
    void go(() => startCheckout({ plan: billing === 'yearly' ? 'pro_ai_yearly' : 'pro_ai_monthly', placement: 'pricing', locale }));
  }

  const price = `$${PRO_AI_PRICE_USD[billing]} ${billing === 'yearly' ? c.card.perYear : c.card.perMonth}`;
  // The offer is on monthly only, and always says what comes after it.
  const firstPrices = { first: `$${FIRST_MONTH_PRICE_USD}`, price: `$${PRO_AI_PRICE_USD.monthly}` };
  const first = firstMonth && billing === 'monthly';
  return (
    <main id="top">
      <section className="pu-sec pu-top">
        <div className="wrap">
          {!paymentsEnabled && <p className="pu-notice">{c.betaBadge}</p>}
          {isLegacyPro && <p className="pu-notice">{getStudioContent(locale).upgradePro.title}. {getYouContent(locale).upgradeProBody}</p>}
          {firstMonth && !isLegacyPro && <p className="pu-notice">{fillTemplate(c.first.notice, firstPrices)}</p>}
          <div className="pu-hero">
            <div className="pu-intro">
              <h1>{c.headline}</h1>
              <p className="pu-lead">{c.subhead}</p>
              <p className="pu-free">{c.freeAsk} <Link href="/" onClick={() => track('pricing-use-free-clicked')}>{c.freeCta}</Link></p>
              <FollowerOrbit alt={c.orbitAlt} label={c.unfollowed} />
            </div>
            <UpgradeCard c={c} mode={mode} billing={billing} onBilling={setBilling} busy={busy} error={error} signedIn={!!userEmail} firstMonth={firstMonth}
              onBuy={buy} onManage={() => void go(() => openBillingPortal(locale))} />
          </div>
        </div>
      </section>
      <PricingExamples c={c} />
      <PricingCompare c={c.compare} />
      <PricingFaq title={c.faqTitle} faq={faq} />
      {mode === 'buy' && (
        <section className="pu-end" id="pu-end">
          <h2>{c.endTitle}</h2>
          <p>{first ? `${fillTemplate(c.first.bar, firstPrices)}. ${fillTemplate(c.first.note, firstPrices)}` : fillTemplate(c.endNote, { price })}</p>
          <button type="button" className="btn pu-btn" disabled={busy} onClick={buy}>{busy ? c.redirecting : c.upgrade}</button>
        </section>
      )}
      {mode === 'buy' && <PricingSticky label={busy ? c.redirecting : c.ctaShort} price={`$${first ? FIRST_MONTH_PRICE_USD : PRO_AI_PRICE_USD[billing]}`} per={first ? c.first.bar.replace('{first}', '').trim() : billing === 'yearly' ? c.card.perYear : c.card.perMonth}
        save={billing === 'yearly' ? fillTemplate(c.card.save, { pct: PRO_AI_YEARLY_SAVE_PCT }) : null} note={first ? fillTemplate(c.first.then, firstPrices) : c.cancelNote} disabled={busy} onBuy={buy} />}
    </main>
  );
}
