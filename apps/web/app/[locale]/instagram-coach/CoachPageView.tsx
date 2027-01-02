import '@/styles/home-base.css';
import '@/styles/home-page.css';
import '@/styles/pillar.css';
import '@/styles/pricing.css';
import '@/styles/coach-page.css';
import { Link } from '@/i18n/navigation';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { Ic, type IconName } from '@/components/home/icons';
import { SampleView } from '@/components/pro/SampleView';
import { PRO_AI_PRICE_USD } from '@/lib/pricing';
import type { PricingContent } from '../pricing/content';
import { fillTemplate } from '../pricing/fill';
import { PricingFaq } from '../pricing/PricingMore';
import { PricingSticky } from '../pricing/PricingSticky';
import { CoachTry } from './CoachTry';
import type { CoachTryContent } from './coachTry.content';
import type { CoachPageContent } from './content';
import { COACH_STEPS } from './steps';

const PLANS = '/pricing?plan=monthly';
const STAY_ICONS: IconName[] = ['bell', 'chart', 'mail'];

// The public coach page: try the coach, then the three things it does, each
// next to a working example. Server rendered, so crawlers read all of it.
export function CoachPageView({ c, p, t }: { c: CoachPageContent; p: PricingContent; t: CoachTryContent }) {
  const steps = COACH_STEPS.map((kind) => p.features.items.find((f) => f.kind === kind)!);
  const cta = `${fillTemplate(p.card.cta, { price: `$${PRO_AI_PRICE_USD.monthly}` })} ${p.card.perMonth}`;
  return (
    <div className="hm hm-page pl pr-page cp">
      <SiteHeader />
      <main>
        <section className="wrap cp-hero">
          <div>
            <h1>{c.h1}</h1>
            <p className="cp-lead">{c.h1Sub}</p>
            <div className="pl-ctas">
              <Link className="btn pu-btn" id="pu-buy" href={PLANS}>{cta}</Link>
              <Link className="btn sec" href="/app/results?sample=1">{c.trySample}</Link>
            </div>
            <ul className="pl-chips">{c.chips.map((t) => <li key={t}><Ic n="check" s={13} />{t}</li>)}</ul>
          </div>
          <CoachTry t={t} sample={p.sample} />
        </section>

        <ol className="wrap cp-steps">
          {steps.map((s, i) => (
            <li key={s.kind}>
              <div><b className="cp-n" aria-hidden="true">{i + 1}</b><h2>{s.h}</h2><p>{s.p}</p></div>
              <div className={`cp-panel pu-${s.kind}-c`}><SampleView kind={s.kind} s={p.sample} /></div>
            </li>
          ))}
        </ol>
        <p className="wrap cp-sample">{p.features.note}</p>

        <section className="wrap cp-stay">
          <h2>{c.stayH}</h2>
          <ul>{c.stay.map((s, i) => <li key={s.t}><span><Ic n={STAY_ICONS[i] ?? 'check'} s={20} /></span><div><b>{s.t}</b><p>{s.b}</p></div></li>)}</ul>
        </section>

        <section className="wrap cp-why">
          <h2>{c.whyH}</h2>
          <ul>{c.why.map((w) => <li key={w.t}><Ic n="check" s={18} />{w.t}</li>)}</ul>
        </section>

        <section className="wrap cp-sees">
          <Ic n="lock" s={26} />
          <div><h2>{c.seesH}</h2><p>{c.sees}</p><p>{c.never}</p></div>
        </section>

        <PricingFaq title={c.faqH} faq={c.faq} />

        <section className="pu-end" id="pu-end">
          <h2>{c.finalH}</h2>
          <p>{c.priceH}</p>
          <Link className="btn pu-btn" href={PLANS}>{cta}</Link>
        </section>

        <nav className="wrap pl-links cp-links" aria-label={c.moreH}>
          <Link href="/instagram" className="gl">{c.more.instagram}<Ic n="arrow" s={13} /></Link>
          <Link href="/instagram-updates" className="gl">{c.more.brief}<Ic n="arrow" s={13} /></Link>
          <Link href="/compare" className="gl">{c.more.compare}<Ic n="arrow" s={13} /></Link>
        </nav>
      </main>
      <PricingSticky href={PLANS} label={cta} price="Pro AI" note={p.cancelNote} />
      <SiteFooter />
    </div>
  );
}
