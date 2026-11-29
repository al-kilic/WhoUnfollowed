'use client';

import type { ComponentType } from 'react';
import { ListChecks, Menu, MessageCircle, Radar, Sun } from 'lucide-react';
import { Link, usePathname } from '@/i18n/navigation';
import { useStudio } from './StudioContext';
import { COACH, sectionOf } from './StudioNav';

// Phones only (CSS hides both above 900px). A tab bar at the bottom, in reach
// of the thumb, for the sections people use most; "More" opens the full menu.
// Coach covers Ask, Create and Plan, which share the switch below.

type Tab = { key: 'today' | 'results' | 'radar'; href: string; icon: ComponentType<{ size?: number }> };
const TABS: Tab[] = [
  { key: 'today', href: '/app/today', icon: Sun },
  { key: 'results', href: '/app/results', icon: ListChecks },
  { key: 'radar', href: '/app/radar', icon: Radar },
];

export function PhoneTabBar({ onMore, moreOpen }: { onMore: () => void; moreOpen: boolean }) {
  const { c, hasProAi } = useStudio();
  const sec = sectionOf(usePathname())?.key;
  const coachOn = COACH.some((it) => it.key === sec);
  return (
    <nav className="s-bnav" aria-label={c.name}>
      {TABS.map(({ key, href, icon: Ic }) => (
        <Link key={key} href={href} className={sec === key ? 'on' : undefined} aria-current={sec === key ? 'page' : undefined}>
          <Ic size={20} /><span>{c.nav[key]}</span>
        </Link>
      ))}
      <Link href="/app/ask" className={coachOn ? 'on' : undefined} aria-current={coachOn ? 'page' : undefined}>
        <MessageCircle size={20} /><span>{c.groupCoach}</span>
        {!hasProAi && <><i className="s-bnav-pro" aria-hidden="true">{c.plan.proAi}</i><span className="s-sr">({c.lock.proAi})</span></>}
      </Link>
      <button type="button" onClick={onMore} aria-label={c.menu} aria-expanded={moreOpen}>
        <Menu size={20} /><span aria-hidden="true">{c.more}</span>
      </button>
    </nav>
  );
}

// On a coach page: Ask, Create and Plan side by side, so moving between them
// doesn't need the menu.
export function PhoneCoachSwitch() {
  const { c } = useStudio();
  const sec = sectionOf(usePathname())?.key;
  if (!COACH.some((it) => it.key === sec)) return null;
  return (
    <nav className="s-cswitch" aria-label={c.groupCoach}>
      {COACH.map(({ key, href, icon: Ic }) => (
        <Link key={key} href={href} className={sec === key ? 'on' : undefined} aria-current={sec === key ? 'page' : undefined}>
          <Ic size={15} />{c.nav[key]}
        </Link>
      ))}
    </nav>
  );
}
