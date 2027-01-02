'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Ic } from '@/components/home/icons';

// Whenever no buy button is on screen, this bar is: one tap to checkout from
// anywhere on the page, on phones and computers. On /instagram-coach it is a
// link to the plans instead.
export function PricingSticky({ label, price, per, save, note, disabled, onBuy, href }: { label: string; price: string; per?: string; save?: string | null; note: string; disabled?: boolean; onBuy?: () => void; href?: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const buttons = document.querySelectorAll('#pu-buy, #pu-end .pu-btn');
    if (!buttons.length || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.intersectionRatio >= 0.6) seen.add(e.target);
        else seen.delete(e.target);
      }
      setShow(seen.size === 0);
      // A button mostly hidden under the 62px header does not count as on screen.
    }, { rootMargin: '-62px 0px 0px 0px', threshold: [0, 0.6] });
    buttons.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);
  const text = <span>{label}<Ic n="arrow" s={17} /></span>;
  return (
    <div className={`pu-bar${show ? ' on' : ''}${href ? ' link' : ''}`} aria-hidden={!show}>
      <span className="pu-bar-t"><span><b>{price}</b> {per}{save && <i>{save}</i>}</span><small>{note}</small></span>
      {href
        ? <Link className="btn pu-btn" href={href} tabIndex={show ? 0 : -1}>{text}</Link>
        : <button type="button" className="btn pu-btn" tabIndex={show ? 0 : -1} disabled={disabled} onClick={onBuy}>{text}</button>}
    </div>
  );
}
