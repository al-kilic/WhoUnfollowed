import type { AppLocale } from '@/i18n/routing';
import type { HomeContent } from '@/app/[locale]/homeContent';
import type { HomeCopy } from './copy';
import { fill } from './copy';
import { Ic } from './icons';
import { HeroUpload } from './HeroUpload';
import { AVATARS, HANDLES, SETS, monthYear, shortDay } from './fx/data';

// The hero: headline, the drop box, the live counters, and the sample deck
// on the right (filled and animated by HomeFx).
export function HomeHero({ c, fx, errors, isPro, stats, locale }: {
  c: HomeCopy['hero']; fx: HomeCopy['fx']; errors: HomeContent['hero']; isPro: boolean;
  stats: { snapshots: number; avgNonFollowers: number }; locale: AppLocale;
}) {
  const n = (x: number) => x.toLocaleString(locale);
  const icons = ['lock', 'code', 'check'] as const;
  return (
    <section className="hero" id="upload">
      <div className="h-amb" aria-hidden="true"><i /><i /><i /><i /><canvas className="h-noise" /></div>
      <div className="h-glow" aria-hidden="true" />
      <div className="wrap">
        <div>
          <div className="eyebrow lab">
            {c.eyebrow.map((t, i) => <span key={t}><Ic n={icons[i]!} s={13} /><span>{t}</span></span>)}
          </div>
          <h1 className="h1">
            <span className="ln"><span>{c.h1a}</span></span>
            <span className="ln"><span>{c.h1b}</span></span>
            <span className="ln"><span><span>{c.h1c}</span> <span className="strike">{c.h1e}</span></span></span>
            <span className="ln plat"><span>{c.h1p}</span></span>
          </h1>
          <HeroUpload c={c} errors={errors} isPro={isPro} />
          <div className="proof" aria-label={fill(c.proofAria, { a: n(stats.snapshots), b: n(stats.avgNonFollowers) })}>
            <div className="pf"><span className="odo" data-n={stats.snapshots}>{n(stats.snapshots)}</span><span className="pl">{c.proof[0]}</span></div>
            <div className="pf"><span className="odo bad" data-n={stats.avgNonFollowers}>{n(stats.avgNonFollowers)}</span><span className="pl">{c.proof[1]}</span></div>
            <div className="pf"><span className="odo zero-n" data-n={0}>0</span><span className="pl"><Ic n="check" s={11} className="pl-ok" /><span>{c.proof[2]}</span></span></div>
          </div>
        </div>
        <div className="machine" id="machine">
          <div className="dk" id="win">
            <div className="dk-head" aria-live="off">
              <div className="dk-n"><span className="dk-cnt num" id="bigN">{n(SETS[0]![0])}</span><span className="dk-t"><b>{c.deckT}</b><span>{c.deckOf} <b className="num" id="bigM">{n(SETS[0]![1])}</b> {c.deckPeople}</span></span></div>
              <span className="dk-delta"><b id="dlt">+{SETS[0]![2]}</b> {c.since} <span id="dld">{shortDay(locale, SETS[0]![3])}</span></span>
              <div className="split" aria-hidden="true"><i className="a" id="splA" /><i className="b" id="splB" /></div>
            </div>
            <div className="deck" id="deck">
              {/* The first five cards are in the server HTML so the deck is there at first paint; HomeFx adopts them. */}
              {[4, 3, 2, 1, 0].map((i) => {
                const h = HANDLES[i]!;
                const k = i;
                return (
                  <div key={h} className="dcard" style={{ zIndex: 10 - k, transform: `translateY(${k * 11}px) scale(${1 - k * 0.045})`, opacity: k > 2 ? 0 : 1 - k * 0.2 }} inert={k > 0}>
                    <div className="dc-h">
                      <span className="av ring ph">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={AVATARS[i]!} alt={fx.photoAlt.replace('{h}', h)} width={50} height={50} decoding="async" fetchPriority={k === 0 ? 'high' : 'auto'} />
                      </span>
                      <span><b>@{h}</b><small>{fx.platform}</small></span>
                    </div>
                    <div className="dc-f"><div><span>{fx.follow}</span><b>{fx.since.replace('{d}', monthYear(locale, `${2020 + (i * 5) % 6}-${String(((i * 7) % 12) + 1).padStart(2, '0')}-15`))}</b></div><div><span>{fx.follows}</span><b className="no">{fx.no}</b></div></div>
                    <button className="ufb" type="button"><Ic n="minus" s={13} />{fx.unfollow}</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
