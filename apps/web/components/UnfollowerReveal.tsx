'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Account } from '@ig-tracker/core';
import '@/styles/reveal.css';
import { track, Events } from '@/lib/analytics';
import { startCheckout, type CheckoutPlacement } from '@/lib/checkoutClient';
import { proAiPricesAt, isLaunchPricing, STANDARD_PRO_AI_PRICE_USD } from '@/lib/pricing';
import type { AppLocale } from '@/i18n/routing';
import { getUnfollowerRevealContent } from './unfollowerReveal.content';

function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), template);
}

// How many real names a free user sees. Enough to prove the list is real,
// never enough to make paying pointless.
export function visibleNameCount(lost: number): number {
  if (lost >= 4) return 2;
  if (lost >= 2) return 1;
  return 0;
}

// Placeholder rows for the hidden names. Random letters with random lengths,
// never derived from the real usernames, so the blur hides nothing that could
// be read back out of the page.
function placeholderHandles(count: number): string[] {
  const letters = 'abcdefghijklmnopqrstuvwxyz._';
  return Array.from({ length: count }, () => {
    const len = 7 + Math.floor(Math.random() * 9);
    return Array.from({ length: len }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  });
}

function countBucket(n: number): string {
  if (n === 0) return '0';
  if (n <= 5) return '1-5';
  if (n <= 20) return '6-20';
  return '21+';
}

// The paid moment: real count of who left since the last export, a couple of
// real names, the rest blurred placeholders. Only the visible names ever
// reach the DOM.
export function UnfollowerReveal({ lostFollowers, newFollowersCount, sinceLabel, locale, placement, onCheckoutStart, children }: {
  lostFollowers: Account[];
  newFollowersCount: number;
  sinceLabel: string;
  locale: AppLocale;
  placement: CheckoutPlacement;
  // Runs right before the redirect to Stripe (e.g. to remember which
  // comparison to open after paying).
  onCheckoutStart?: () => void;
  // Extra actions under the offer (e.g. "Continue free").
  children?: React.ReactNode;
}) {
  const c = getUnfollowerRevealContent(locale);
  const [loading, setLoading] = useState<'pro_ai_yearly' | 'pro_ai_monthly' | null>(null);
  const [error, setError] = useState(false);
  const n = lostFollowers.length;

  const visible = useMemo(() => {
    const k = visibleNameCount(n);
    // Most recently gained followers first: the ones people least expect to lose.
    return [...lostFollowers].sort((a, b) => (b.followedAt ?? 0) - (a.followedAt ?? 0)).slice(0, k);
  }, [lostFollowers, n]);
  const hiddenCount = n - visible.length;
  const [placeholders] = useState(() => placeholderHandles(Math.min(4, hiddenCount)));
  const prices = proAiPricesAt();

  useEffect(() => { track(Events.revealView, { count_bucket: countBucket(n), placement }); }, [n, placement]);

  async function buy(plan: 'pro_ai_yearly' | 'pro_ai_monthly') {
    setLoading(plan);
    setError(false);
    onCheckoutStart?.();
    const ok = await startCheckout({ plan, placement, locale });
    if (!ok) { setError(true); setLoading(null); }
  }

  const title = n === 0
    ? fill(c.titleNone, { date: sinceLabel })
    : n === 1
      ? fill(c.titleOne, { date: sinceLabel })
      : fill(c.titleMany, { n: n.toLocaleString(locale), date: sinceLabel });

  return (
    <div className="rv">
      <div className="rv-head">
        <span className="rv-badge"><i aria-hidden="true" />{c.eyebrow}</span>
        <h2 id="unfollower-reveal-title" className="rv-title">{title}</h2>
        {newFollowersCount > 0 && <span className="rv-new">{fill(c.newFollowers, { n: newFollowersCount.toLocaleString(locale) })}</span>}
      </div>

      {n > 0 && (
        <ul className="rv-list">
          {visible.map((a) => (
            <li key={a.username} className="rv-row">
              <span className="rv-av" aria-hidden="true">{a.username.charAt(0)}</span>@{a.username}
            </li>
          ))}
          {placeholders.map((p, i) => (
            <li key={i} className="rv-row hid" aria-hidden="true">
              <span className="rv-av">{p.charAt(0)}</span>@{p}
            </li>
          ))}
          {hiddenCount > placeholders.length && (
            <li className="rv-more">{fill(c.moreHidden, { n: (hiddenCount - placeholders.length).toLocaleString(locale) })}</li>
          )}
        </ul>
      )}

      <p className="rv-body">{n === 0 ? c.noneBody : c.body}</p>

      {n > 0 && (
        <div className="rv-cta">
          <button type="button" className="rv-buy" onClick={() => void buy('pro_ai_yearly')} disabled={loading !== null}>
            {loading === 'pro_ai_yearly' ? c.redirecting : fill(c.cta, { price: `$${prices.yearly}` })}
          </button>
          <button type="button" className="rv-alt" onClick={() => void buy('pro_ai_monthly')} disabled={loading !== null}>
            {loading === 'pro_ai_monthly' ? c.redirecting : fill(c.monthly, { price: `$${prices.monthly}` })}
          </button>
          {isLaunchPricing() && <span className="rv-launch">{fill(c.launch, { std: `$${STANDARD_PRO_AI_PRICE_USD.yearly}` })}</span>}
          {error && <p role="alert" className="rv-err">{c.error}</p>}
        </div>
      )}

      {children}
    </div>
  );
}
