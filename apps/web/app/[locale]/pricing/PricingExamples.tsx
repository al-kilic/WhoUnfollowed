'use client';

import { useState } from 'react';
import { SampleView } from '@/components/pro/SampleView';
import type { PricingContent } from './content';

// What Pro AI does, one example at a time. Wide screens: a list on the left
// picks the example. Phones: the same examples as cards to swipe.
export function PricingExamples({ c }: { c: PricingContent }) {
  const [open, setOpen] = useState(0);
  const f = c.features;
  return (
    <section className="pu-sec" id="features" aria-labelledby="pu-features-h">
      <div className="wrap pu-features">
        <div>
          <h2 id="pu-features-h">{f.title}</h2>
          <div className="pu-tabs">
            {f.items.map((t, i) => (
              <button key={t.kind} type="button" aria-pressed={i === open} onClick={() => setOpen(i)}>{t.h}<span><span>{t.p}</span></span></button>
            ))}
          </div>
          <p className="pu-sample">{f.note}</p>
        </div>
        <div className="pu-deck">
          {f.items.map((t, i) => (
              <article key={t.kind} className={`pu-${t.kind}-c${i === open ? ' on' : ''}`}>
                <div className="pu-deck-t"><h3>{t.h}</h3><p>{t.p}</p></div>
                <SampleView kind={t.kind} s={c.sample} />
              </article>
          ))}
        </div>
      </div>
    </section>
  );
}
