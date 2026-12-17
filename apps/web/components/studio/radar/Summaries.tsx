'use client';

import { useMemo } from 'react';
import { growthTimeline, runHealthChecks } from '@ig-tracker/core';
import { Award, Clock, Crosshair, Flame, Heart, TrendingUp, UserMinus, Users } from 'lucide-react';
import { hasPendingRequests, triageKeyOf } from '@/lib/platform';
import { useTriage } from '@/hooks/useTriage';
import { useStudio } from '../StudioContext';
import { Tiles, type Tile } from '../Tiles';
import type { RadarData } from './RadarGate';
import { getSummaryContent } from './summary.content';
import { unmarked } from './StudioFixes';

// Counts only, worked out in the browser. Locked tabs still show these: they
// are the same numbers the free Overview already shows in other words.

export function FixesSummary({ d }: { d: RadarData }) {
  const { locale } = useStudio();
  const k = getSummaryContent(locale).fixes;
  const { triage } = useTriage(triageKeyOf(d.snapshot));
  // Same rule as the list below: accounts already marked drop out, and a fix with none left is done.
  const f = useMemo(() => {
    const raw = runHealthChecks({ current: d.snapshot, previous: d.previousSnapshot, earlier: d.earlierSnapshots }).filter((x) => x.id !== 'second_export');
    const shown = raw.map((x) => unmarked(x, triage));
    return shown.filter((x, i) => x.accounts.length > 0 || raw[i]!.accounts.length === 0);
  }, [d.snapshot, d.previousSnapshot, d.earlierSnapshots, triage]);
  const accounts = new Set(f.flatMap((x) => x.accounts.map((a) => a.username))).size;
  // Red goes on what is urgent (high impact), not on the plain total.
  const high = f.filter((x) => x.impact >= 60).length;
  return <Tiles tiles={[
    { label: k.found, value: f.length, icon: Crosshair },
    { label: k.high, value: high, icon: Flame, tone: high ? 'bad' : 'good' },
    // The parts too (97 + 212 + 6), so the total says where it comes from.
    { label: k.accounts, value: f.length > 1 ? <>{accounts.toLocaleString(locale)} <small style={{ fontSize: 13, fontWeight: 400, color: 'var(--mute)' }}>({f.map((x) => x.accounts.length.toLocaleString(locale)).join(' + ')})</small></> : accounts.toLocaleString(locale), icon: Users },
  ]} />;
}

export function GrowthSummary({ d }: { d: RadarData }) {
  const { locale } = useStudio();
  const k = getSummaryContent(locale).growth;
  const t = useMemo(() => growthTimeline(d.snapshot), [d.snapshot]);
  const first = [...d.platformSnapshots].sort((a, b) => a.exportedAt - b.exportedAt)[0];
  const delta = first && first.exportedAt < d.snapshot.exportedAt ? d.snapshot.followers.length - first.data.followers.length : null;
  const month = t.best ? new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${t.best.month}-15T12:00:00Z`)) : '–';
  const tiles: Tile[] = [
    { label: k.followers, value: d.snapshot.followers.length.toLocaleString(locale), icon: Users },
    { label: k.sinceFirst, value: delta === null ? '–' : `${delta > 0 ? '+' : ''}${delta.toLocaleString(locale)}`, icon: TrendingUp, tone: delta === null ? undefined : delta >= 0 ? 'good' : 'bad' },
    { label: k.bestMonth, value: month, icon: Award },
    { label: k.lastYear, value: `${Math.round(t.lastYearShare * 100)}%`, icon: Clock },
  ];
  return <Tiles tiles={tiles} />;
}

// Scrolls to the pending requests card and moves keyboard focus there.
export function goToPending() {
  const el = document.getElementById('pending-requests');
  if (!el) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  el.focus({ preventScroll: true });
}

export function PeopleSummary({ d }: { d: RadarData }) {
  const { locale } = useStudio();
  const k = getSummaryContent(locale).people;
  const n = (x: number) => x.toLocaleString(locale);
  const tiles: Tile[] = [
    { label: k.mutuals, value: n(d.mutuals.length), icon: Users, tone: 'acc' },
    { label: k.fans, value: n(d.fans.length), icon: Heart },
    { label: k.oneWay, value: n(d.nonFollowers.length), icon: UserMinus, tone: 'bad' },
  ];
  // Requests you sent that were never accepted: amber, and a tap jumps to
  // their card at the bottom of the page.
  if (hasPendingRequests(d.platform)) tiles.push({ label: k.pending, value: n(d.snapshot.pendingRequests?.length ?? 0), icon: Clock, tone: 'amber', hint: k.pendingHint, onClick: () => goToPending() });
  return <Tiles tiles={tiles} />;
}
