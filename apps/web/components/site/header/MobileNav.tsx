'use client';

import NextLink from 'next/link';
import { Link } from '@/i18n/navigation';
import { Ic } from '@/components/home/icons';
import type { HomeCopy } from '@/components/home/copy';
import { LangButtons } from './LangDropdown';
import { MobileAccount } from './HeaderAccount';
import { GITHUB, LEARN_PATHS, META_EXPORT } from './links';

// The phone menu under the header bar. What people come for first (coach,
// pricing, Studio, source, sign in); "How it works" and the guides fold away
// below, so the menu fits one screen. Privacy sits under How it works only.
export function MobileNav({ c, open, close }: { c: HomeCopy['nav']; open: boolean; close: () => void }) {
  const guides = LEARN_PATHS.map((p, i) => [p, c.learnItems[i]] as const).filter(([p]) => p !== '/privacy');
  return (
    <div className={`mnav${open ? ' open' : ''}`} id="mnav">
      <span className="lab">WhoUnfollowed</span>
      <nav className="m-main" aria-label={c.menu}>
        <Link href="/instagram-coach" onClick={close}>{c.coach}<span className="chip">{c.proAi}</span></Link>
        <Link href="/pricing" onClick={close}>{c.pricing}</Link>
        <Link href="/app" onClick={close} className="m-studio">{c.openStudio}<span aria-hidden="true">→</span></Link>
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" onClick={close}>{c.mGithub}</a>
        <MobileAccount c={c} close={close} />
      </nav>
      <details className="m-more">
        <summary>{c.howItWorks}<Ic n="ch" className="ch" /></summary>
        <div className="m-list">
          <a href={META_EXPORT} target="_blank" rel="noopener noreferrer" onClick={close}>{c.mExport}</a>
          <Link href="/how-to-export" onClick={close}>{c.guideTitle}</Link>
          <Link href="/privacy" onClick={close}>{c.privTitle}</Link>
        </div>
      </details>
      <details className="m-more">
        <summary>{c.guides}<Ic n="ch" className="ch" /></summary>
        <div className="m-list two">
          {guides.map(([p, label]) => <Link key={p} href={p} onClick={close}>{label}</Link>)}
          <NextLink href="/blog" onClick={close} className="all">{c.allGuides}</NextLink>
        </div>
      </details>
      <LangButtons label={c.language} />
    </div>
  );
}
