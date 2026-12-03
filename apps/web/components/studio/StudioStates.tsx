'use client';

import { FileArchive, Hourglass, ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useStudio } from './StudioContext';
import { SampleTryButton } from './sample/SampleTryButton';
import { getSampleContent } from './sample/sample.content';
import { CloudRestore } from './CloudRestore';

// A skeleton of a Studio page, shown the moment a link is clicked.
export function StudioLoading() {
  const { c } = useStudio();
  return (
    <div role="status" aria-label={c.loading} className="s-skel">
      <span className="s-shim" style={{ width: 220, height: 26 }} />
      <span className="s-shim" style={{ width: 360, height: 34, borderRadius: 10 }} />
      <div className="s-skel-g"><span className="s-shim" /><span className="s-shim" /></div>
      <div className="s-skel-g three"><span className="s-shim" /><span className="s-shim" /><span className="s-shim" /></div>
    </div>
  );
}

// No export in this browser yet. Friendly, not a warning: what Studio does,
// three plain steps, and (signed out) a clear way to sign in.
export function StudioEmpty() {
  const { c, locale, tier } = useStudio();
  const e = c.empty;
  const anon = tier === 'anon';
  return (
    <>
    <CloudRestore />
    <section className="s-card s-pad s-empty">
      <span className="s-bic big tone-acc" style={{ margin: '0 auto 14px' }}><FileArchive size={20} /></span>
      <h1 className="s-empty-t">{anon ? e.anonTitle : e.title}</h1>
      <p className="s-sub-t s-empty-b">{anon ? e.anonBody : e.body}</p>
      <ol className="s-empty-steps">
        {e.steps.map((step, i) => <li key={step}><span aria-hidden="true">{i + 1}</span>{step}</li>)}
      </ol>
      <div className="s-row s-empty-acts">
        <Link href="/" className="s-btn">{e.upload}</Link>
        <Link href="/how-to-export" className="s-btn sec">{e.howTo}</Link>
      </div>
      <p className="s-empty-priv"><ShieldCheck size={14} aria-hidden="true" />{e.privacy}</p>
      {anon && (
        <p className="s-empty-acct">
          {e.haveAccount} <Link href="/login">{c.signIn}</Link>
          <span className="s-sub-t"> · {e.noAccount}</span>
        </p>
      )}
      <div className="s-sample-try">
        <span className="s-sub-t" style={{ fontSize: 13 }}>{getSampleContent(locale).tryHint}</span>
        <SampleTryButton entry="empty" />
      </div>
    </section>
    </>
  );
}

// A page that is planned but not built. Says so plainly; nothing behind it.
export function ComingLater({ title, body, points }: { title: string; body: string; points: string[] }) {
  const { c } = useStudio();
  return (
    <section className="s-later-card s-col" style={{ gap: 12 }}>
      <span className="s-badge dashed" style={{ alignSelf: 'flex-start' }}><Hourglass size={12} />{c.comingLater}</span>
      <h2 style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-.02em', margin: 0 }}>{title}</h2>
      <p className="s-sub-t" style={{ margin: 0, fontSize: 14, maxWidth: '62ch' }}>{body}</p>
      <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5, color: 'var(--mute)' }}>
        {points.map((p) => <li key={p}>{p}</li>)}
      </ul>
    </section>
  );
}
