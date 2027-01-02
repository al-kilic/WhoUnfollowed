'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/components/AuthProvider';
import type { AppLocale } from '@/i18n/routing';
import { trackUpgradeClick } from '@/lib/analytics';
import { getStudioContent, type SheetFeature, type StudioContent } from './studio.content';
import { UpgradeSheet } from './UpgradeSheet';
import { useCoachState } from '@/components/studio/coach/core/useCoachState';
import { useSampleOn } from '@/lib/sample/sampleMode';
import { earlyLifetimePrices } from '@/lib/pricing';

import { studioTier, type StudioTier } from './tier';
export type { StudioTier };

interface StudioValue {
  locale: AppLocale;
  c: StudioContent;
  tier: StudioTier;
  // True when the Radar, compare and History parts are unlocked (Pro or Pro AI).
  hasPro: boolean;
  hasProAi: boolean;
  // The signed-in member really has Pro AI (hasProAi is also true in sample
  // mode, which shows every Pro AI screen unlocked on the made-up account).
  memberProAi: boolean;
  userId: string | null;
  // Signup date (epoch seconds), null when signed out.
  memberSince: number | null;
  // Pro AI state (credits, onboarding, latest read). Null until loaded, and
  // never requested without Pro AI.
  coach: ReturnType<typeof useCoachState>;
  // count: how many accounts the click was about (who left), shown on the sheet.
  openUpgrade: (feature: SheetFeature, count?: number) => void;
  // Where Studio dialogs render, so they keep Studio's styles.
  portal: HTMLElement | null;
  // Early Lifetime Pro AI prices, only when both coupons are set on the server
  // (lib/launchOffers.ts earlyOfferCoupons); null for everyone else.
  earlyPrices: { monthly: number; yearly: number } | null;
  // Checkout will take the first month down to $4.99 (lib/firstMonth.ts).
  firstMonth: boolean;
}

const Ctx = createContext<StudioValue | null>(null);

export function StudioProvider({ locale, earlyCoupons = null, firstMonth = false, children }: { locale: AppLocale; earlyCoupons?: { monthly: boolean; yearly: boolean } | null; firstMonth?: boolean; children: ReactNode }) {
  const auth = useAuth();
  const [sheet, setSheet] = useState<{ feature: SheetFeature; count?: number | undefined } | null>(null);
  // The sheet's portal lands inside the .studio wrapper so it gets Studio's styles.
  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
  // Right after checkout (?welcome=1) the webhook may not have landed when the
  // page renders, so ask for the coach state anyway; it retries until active.
  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => { setJustPaid(new URLSearchParams(window.location.search).get('welcome') === '1'); }, []);
  // Sample mode shows Pro AI fully unlocked on the made-up account. Its coach
  // calls are answered in the browser (lib/sample/sampleIntercept.ts), so it
  // never reaches the AI API or spends anything.
  const sample = useSampleOn();
  const coach = useCoachState(auth.hasProAi || justPaid || sample, sample ? 'sample' : 'real');
  const { tier, hasProAi: realProAi } = studioTier(auth, !sample && coach.state !== null);
  const hasProAi = realProAi || sample;

  // The sheet only ever opens from a click, never on page load.
  const openUpgrade = useCallback((feature: SheetFeature, count?: number) => {
    trackUpgradeClick(`studio-${feature}`);
    setSheet({ feature, count });
  }, []);

  const value = useMemo<StudioValue>(() => ({
    locale,
    c: getStudioContent(locale),
    tier,
    // The made-up sample account shows every non-AI part, unlocked.
    hasPro: sample || tier === 'pro' || tier === 'proAi',
    hasProAi,
    memberProAi: realProAi,
    userId: auth.userId,
    memberSince: auth.memberSince,
    coach,
    openUpgrade,
    portal,
    earlyPrices: earlyCoupons?.monthly && earlyCoupons.yearly ? earlyLifetimePrices() : null,
    firstMonth,
  }), [locale, tier, hasProAi, realProAi, sample, auth.userId, auth.memberSince, coach, openUpgrade, portal, earlyCoupons?.monthly, earlyCoupons?.yearly, firstMonth]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div ref={setPortal} />
      <UpgradeSheet feature={sheet?.feature ?? null} count={sheet?.count} onClose={() => setSheet(null)} container={portal} />
    </Ctx.Provider>
  );
}

export function useStudio(): StudioValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStudio must be used inside <StudioProvider>');
  return v;
}
