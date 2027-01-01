'use client';

import { useState } from 'react';
import { getPathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { PRO_AI_PRICE_USD, PRO_AI_YEARLY_SAVE_PCT, TOPUP_PRICE_USD, TOPUP_VALID_MONTHS } from '@/lib/pricing';
import { startCheckout, type CheckoutPlan } from '@/lib/checkoutClient';
import { openBillingPortal } from '@/lib/billingPortalClient';
import { getStudioContent } from '@/components/studio/studio.content';
import { getYouContent } from '@/components/studio/you/you.content';
import type { PricingContent } from './content';
import type { PricingMore } from './pricingMore.content';
import { fillTemplate } from './fill';
import { FreeCard, ProCard, type Billing } from './PricingCards';
import { PricingPrivacy, PricingFaq } from './PricingExtras';
import { PricingPerks } from './PricingPerks';
import { PricingCompare } from './PricingCompare';
import { PricingSticky } from './PricingSticky';

interface Props {
  userEmail: string | null;
  paymentsEnabled: boolean;
  // A Pro AI subscriber: Manage billing instead of the buy button.
  isPro?: boolean;
  // Old one-time Pro unlock still running: show the upgrade note.
  isLegacyPro?: boolean;
  // Lifetime is no longer sold; people who own it see a note, not a buy button.
  isLifetimeMember?: boolean;
  content: PricingContent;
  more: PricingMore;
  faq: { q: string; a: string }[];
  locale: AppLocale;
}

export { fillTemplate };

// /pricing in the homepage's look (Nov 2026): Free and Pro AI, monthly or
// yearly. Prices come from lib/pricing.ts.
export function PricingClient({ userEmail, paymentsEnabled, isPro = false, isLegacyPro = false, isLifetimeMember = false, content, more, faq, locale }: Props) {
  const [billing, setBilling] = useState<Billing>('yearly');
  const [loading, setLoading] = useState<CheckoutPlan | 'portal' | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    const plan: CheckoutPlan = billing === 'yearly' ? 'pro_ai_yearly' : 'pro_ai_monthly';
    if (!paymentsEnabled) { window.location.href = getPathname({ href: userEmail ? '/app' : '/signup', locale }); return; }
    setLoading(plan); setError(null);
    if (!(await startCheckout({ plan, placement: 'pricing', locale }))) { setError(content.errorGeneric); setLoading(null); }
  }
  async function manage() {
    setLoading('portal'); setError(null);
    if (!(await openBillingPortal(locale))) { setError(content.errorGeneric); setLoading(null); }
  }

  const up = getStudioContent(locale).upgradePro;
  // Perk buttons and the phone bar only for people who can buy Pro AI here.
  const canBuy = !isPro && !isLifetimeMember;
  const refill = fillTemplate(content.topupNoteTemplate, { price: `$${TOPUP_PRICE_USD}`, months: TOPUP_VALID_MONTHS });
  return (
    <main id="top">
      <section className="sec pr-sec">
        <div className="wrap">
          <div className="sec-head c">
            {!paymentsEnabled && <span className="pill acc">{content.betaBadge}</span>}
            {isLegacyPro && <span className="pill acc pr-wrap">{up.title}. {getYouContent(locale).upgradeProBody}</span>}
            <h1 className="pr-h1">{content.headline}</h1>
            <p>{content.subhead}</p>
          </div>
          {paymentsEnabled && (
            <div className="bill" role="group" aria-label={content.proLabel}>
              {(['monthly', 'yearly'] as const).map((b) => (
                <button key={b} type="button" aria-pressed={billing === b} onClick={() => setBilling(b)}>
                  {b === 'yearly' ? content.yearly : content.monthly}
                  {b === 'yearly' && <span className="save">{fillTemplate(content.savePctTemplate, { pct: PRO_AI_YEARLY_SAVE_PCT })}</span>}
                </button>
              ))}
            </div>
          )}
          <div id="plans" className="plans">
            <FreeCard c={content} m={more} />
            <ProCard
              c={content} m={more} billing={billing} paymentsEnabled={paymentsEnabled} userEmail={userEmail} isPro={isPro}
              isLifetimeMember={isLifetimeMember} loading={loading} error={error} onBuy={() => void buy()} onManage={() => void manage()}
            />
          </div>
        </div>
      </section>
      <PricingPerks m={more} cta={content.ctaProAi} onBuy={() => void buy()} showBuy={canBuy} />
      <PricingCompare m={more} refill={refill} />
      <PricingPrivacy c={content} />
      <PricingFaq title={content.faqTitle} faq={faq} />
      {canBuy && paymentsEnabled && (
        <PricingSticky label={content.ctaProAi} price={`$${PRO_AI_PRICE_USD[billing]} ${billing === 'yearly' ? content.perYearShort : content.perMonthShort}`}
          note={more.stickyNote} disabled={loading !== null} onBuy={() => void buy()} />
      )}
    </main>
  );
}
