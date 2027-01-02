'use client';

import { useEffect, useState } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import { FIRST_MONTH_PRICE_USD, PRO_AI_PRICE_USD, perMonth } from '@/lib/pricing';
import { getYouContent } from './you/you.content';
import { startCheckout } from '@/lib/checkoutClient';
import { useStudio } from './StudioContext';
import { useAuth } from '@/components/AuthProvider';
import { PRO_BULLETS, type SheetFeature } from './studio.content';

type Billing = 'monthly' | 'yearly';

// The one upgrade surface in Studio. Its title matches what was clicked; the
// offer is always Pro AI (the old Pro is no longer sold).
export function UpgradeSheet({ feature, count, onClose, container }: { feature: SheetFeature | null; count?: number | undefined; onClose: () => void; container: HTMLElement | null }) {
  const { c, locale, tier, coach, earlyPrices, firstMonth } = useStudio();
  const s = c.sheet;
  // Early Lifetime members pay less for Pro AI (coupons applied at checkout,
  // lib/launchOffers.ts), so the sheet says so.
  // The coach state never loads for them (no Pro AI yet), so the account flag decides.
  const { isInsider } = useAuth();
  const insider = tier === 'pro' && (isInsider || coach.state?.plan === 'earlyLifetime');
  // Radar and compare are already theirs: mark those bullets as included.
  const hasProAlready = tier === 'pro';
  const [billing, setBilling] = useState<Billing>('yearly');
  // Phones start on monthly: since launch, phone visitors opened this sheet
  // 26 times and never started a checkout with $99 a year preselected.
  useEffect(() => {
    if (feature) setBilling(window.matchMedia('(max-width: 640px)').matches || firstMonth ? 'monthly' : 'yearly');
  }, [feature, firstMonth]);
  // Opened from who left: lead with their real count and that bullet.
  const left = feature === 'history' && typeof count === 'number' && count > 0 ? count : null;
  const order = s.bullets.map((b, i) => ({ b, i }));
  if (feature === 'history') order.unshift(...order.splice(1, 1));
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // A failed checkout is old news the next time the sheet opens.
  useEffect(() => { setFailed(false); setBusy(false); }, [feature]);
  // Early Lifetime members see their own price on the buttons, not only above them.
  const price = insider && earlyPrices ? earlyPrices : PRO_AI_PRICE_USD;

  const go = async () => {
    setBusy(true);
    setFailed(false);
    const ok = await startCheckout({ plan: billing === 'yearly' ? 'pro_ai_yearly' : 'pro_ai_monthly', placement: 'studio', locale });
    if (!ok) { setBusy(false); setFailed(true); }
  };

  return (
    <Dialog.Root open={feature !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <Dialog.Portal container={container}>
        <Dialog.Backdrop className="s-scrim" />
        <Dialog.Popup className="s-sheet s-upsheet">
          <div className="s-b">
            <div className="s-row" style={{ justifyContent: 'space-between' }}>
              <span className="s-bic tone-acc"><Sparkles size={16} /></span>
              <Dialog.Close aria-label={s.notNow} className="s-btn sec xs"><X size={14} /></Dialog.Close>
            </div>
            <div>
              <div className="s-lab" style={{ marginBottom: 4 }}>{c.plan.proAi}</div>
              <Dialog.Title style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-.02em', lineHeight: 1.2, margin: 0 }}>
                {feature ? s.titles[feature] : ''}
              </Dialog.Title>
              {left !== null && <p className="s-sub-t" style={{ margin: '6px 0 0' }}>{s.leftCount(left.toLocaleString(locale))}</p>}
              {tier === 'pro' && !insider && <p className="s-sub-t" style={{ margin: '6px 0 0' }}>{s.legacyNote}</p>}
              {insider && earlyPrices && <p className="s-sub-t" style={{ margin: '6px 0 0' }}>{getYouContent(locale).early.sheet(`$${earlyPrices.monthly}`, `$${earlyPrices.yearly}`)}</p>}
            </div>
            {left !== null && (
              <div className="s-upsheet-left" aria-label={s.leftHidden} role="img">
                {[62, 48, 55].map((w) => <span key={w} className="s-blur" aria-hidden="true">@{'x'.repeat(Math.round(w / 6))}</span>)}
              </div>
            )}
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 9 }}>
              {order.map(({ b, i }) => (
                <li key={b} className="s-row" style={{ alignItems: 'flex-start', fontSize: 13.5 }}>
                  <Check size={16} style={{ color: 'var(--accent)', marginTop: 1, flexShrink: 0 }} />
                  <span className="s-grow">{b}</span>
                  {hasProAlready && i < PRO_BULLETS && <span className="s-badge" style={{ height: 18, fontSize: 11, flexShrink: 0 }}>{s.included}</span>}
                </li>
              ))}
            </ul>
            <div role="radiogroup" aria-label={c.plan.proAi} className="s-grid s-g2" style={{ gap: 8 }}>
              {(['yearly', 'monthly'] as const).map((b) => (
                <button key={b} type="button" role="radio" aria-checked={billing === b} onClick={() => setBilling(b)} className={`s-ch${billing === b ? ' on' : ''}`}>
                  <span className="s-lab">{b === 'yearly' ? s.yearly : s.monthly}</span>
                  <b style={{ fontSize: 15 }}>{b === 'yearly' ? s.perYear(`$${price.yearly}`) : s.perMonth(`$${price.monthly}`)}</b>
                  {b === 'yearly' && <span className="s-sub-t" style={{ fontSize: 12 }}>{s.yearlyNote(`$${perMonth(price.yearly)}`)}</span>}
                  {b === 'monthly' && firstMonth && <span className="s-sub-t" style={{ fontSize: 12 }}>{s.firstMonth(`$${FIRST_MONTH_PRICE_USD}`)}</span>}
                </button>
              ))}
            </div>
            <Dialog.Description className="s-row s-sub-t" style={{ alignItems: 'flex-start', fontSize: 12, margin: 0 }}>
              <Lock size={13} style={{ marginTop: 2 }} />
              <span>{s.cancel} {s.privacy}</span>
            </Dialog.Description>
            <div className="s-col s-upsheet-act" style={{ gap: 8 }}>
              <button type="button" onClick={go} disabled={busy} className="s-btn lg wide">{s.start}</button>
              {failed && <p role="alert" style={{ fontSize: 13, color: 'var(--bad)', margin: 0 }}>{s.error}</p>}
              <button type="button" onClick={onClose} className="s-btn sec lg wide">{s.notNow}</button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
