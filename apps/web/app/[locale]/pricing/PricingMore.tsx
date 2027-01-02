import type { PricingFaqItem } from './faq';

// One question open at a time (the shared `name`), so the list keeps its
// height. Same answers as the FAQPage structured data in page.tsx.
export function PricingFaq({ title, faq }: { title: string; faq: PricingFaqItem[] }) {
  return (
    <section className="pu-sec" id="faq" aria-labelledby="pu-faq-h">
      <div className="wrap pu-faq">
        <h2 id="pu-faq-h">{title}</h2>
        <div>
          {faq.map(({ q, a }, i) => (
            <details key={q} name="pricing-faq" open={i === 0}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}
