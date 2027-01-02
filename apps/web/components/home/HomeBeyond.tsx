import type { HomeCopy } from './copy';
import { Ic } from './icons';
import { Link } from '@/i18n/navigation';

// Right before pricing: three sample numbers, and what the coach says to do
// about each. Kept to a glance (founder, 2027-01-02: the old six steps were
// too much text, so people skipped it).
export function HomeBeyond({ c }: { c: HomeCopy['beyond'] }) {
  return (
    <section className="sec why" id="why">
      <div className="why-aura" aria-hidden="true"><i /><i /></div>
      <div className="wrap">
        <div className="sec-head c rv"><h2>{c.h2}</h2></div>
        <ul className="why-tips rv" aria-label={c.aria}>
          {c.tips.map(([n, what, todo]) => (
            <li key={n} className="gl">
              <span className="why-k">{c.you}<i>{c.sample}</i></span>
              <b className="num">{n}</b>
              <p>{what}</p>
              <div className="why-do"><Ic n="comment" s={18} /><span><small>{c.so}</small>{todo}</span></div>
            </li>
          ))}
        </ul>
        <div className="why-cta rv"><Link className="btn pri" href="/pricing">{c.cta}</Link></div>
      </div>
    </section>
  );
}
