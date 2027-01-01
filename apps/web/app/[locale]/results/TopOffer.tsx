'use client';

import { useState } from 'react';
import { T } from '@/components/landing/tokens';
import { track, Events } from '@/lib/analytics';
import { startCheckout } from '@/lib/checkoutClient';
import { PRO_AI_PRICE_USD } from '@/lib/pricing';
import { useSeenOnce } from '@/hooks/useSeenOnce';
import { jumpToSection } from '@/components/radar/RadarSection';
import type { AppLocale } from '@/i18n/routing';
import { getNextCheckContent } from './nextCheck.content';

function fill(template: string, price: string): string {
  return template.replace('{price}', price);
}

// Free users, right under the results headline. Most visitors are on phones
// and never scroll past a long list to the full offer at the bottom, so the
// honest "today is not who unfollowed you" note carries the one way to get
// that answer next time. Inline, no pop-up, no timer.
export function TopOffer({ locale, hint }: { locale: AppLocale; hint: { text: string; link: string } }) {
  const c = getNextCheckContent(locale);
  const prices = PRO_AI_PRICE_USD;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const ref = useSeenOnce<HTMLDivElement>(() => track(Events.offerView, { placement: 'results-top' }));

  async function buy(plan: 'pro_ai_yearly' | 'pro_ai_monthly') {
    setBusy(true);
    setError(false);
    if (!(await startCheckout({ plan, placement: 'results', locale }))) { setBusy(false); setError(true); }
  }

  return (
    <div ref={ref} style={{ marginTop: 14, padding: '14px 16px', borderRadius: 14, maxWidth: 640, background: 'rgba(var(--t-accent-rgb),0.06)', border: '1px solid rgba(var(--t-accent-rgb),0.22)', display: 'grid', gap: 12 }}>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: T.inkDim }}>
        {hint.text}{' '}
        <a href="#radar-teaser" onClick={(e) => jumpToSection(e, 'radar-teaser')} style={{ color: T.tealLight, fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap' }}>{hint.link} ↓</a>
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px' }}>
        <button
          type="button"
          onClick={() => void buy('pro_ai_yearly')}
          disabled={busy}
          style={{ padding: '11px 16px', borderRadius: 11, border: 'none', background: T.teal, color: T.onTeal, fontSize: 14, fontWeight: 600, fontFamily: T.sans, cursor: busy ? 'not-allowed' : 'pointer', opacity: busy ? 0.7 : 1 }}
        >
          {busy ? c.redirecting : fill(c.topCta, `$${prices.yearly}`)}
        </button>
        <button
          type="button"
          onClick={() => void buy('pro_ai_monthly')}
          disabled={busy}
          style={{ background: 'none', border: 'none', padding: '6px 0', fontSize: 13, color: T.inkDim, fontFamily: T.sans, textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}
        >
          {fill(c.topMonthly, `$${prices.monthly}`)}
        </button>
      </div>
      {error && <p role="alert" style={{ margin: 0, fontSize: 12.5, color: T.terraText }}>{c.offerError}</p>}
    </div>
  );
}
