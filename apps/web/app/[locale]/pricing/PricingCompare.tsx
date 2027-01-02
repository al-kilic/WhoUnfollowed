import { Ic } from '@/components/home/icons';
import type { Cell, PricingContent } from './content';

function Value({ v, c }: { v: Cell; c: PricingContent['compare'] }) {
  if (typeof v === 'string') return <>{v}</>;
  return v
    ? <><Ic n="check" s={19} /><span className="sr-only">{c.yes}</span></>
    : <><span className="pu-no" aria-hidden="true" /><span className="sr-only">{c.no}</span></>;
}

// The free check next to Pro AI. Every column fits a phone, no sideways scroll.
export function PricingCompare({ c }: { c: PricingContent['compare'] }) {
  return (
    <section className="pu-sec" id="compare" aria-labelledby="pu-compare-h">
      <div className="wrap">
        <div className="pu-compare">
          <h2 id="pu-compare-h">{c.title}</h2>
          <div className="pu-table">
            <table>
              <thead><tr><td /><th scope="col">{c.free}</th><th scope="col" className="pro">{c.pro}</th></tr></thead>
              <tbody>
                {c.rows.map((r) => (
                  <tr key={r.label}><th scope="row">{r.label}</th><td><Value v={r.free} c={c} /></td><td className="pro"><Value v={r.pro} c={c} /></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
