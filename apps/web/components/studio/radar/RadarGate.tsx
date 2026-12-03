'use client';

import type { ReactNode } from 'react';
import { platforms as allPlatforms } from '@ig-tracker/core';
import { PlatformSwitcher } from '@/components/PlatformSwitcher';
import { getDashboardContent } from '@/components/studio/radar/empty/content';
import { PlatformEmptyPanel } from '@/components/studio/radar/empty/PlatformEmptyPanel';
import { useRadarData } from '@/hooks/useRadarData';
import type { ParsedSnapshot } from '@ig-tracker/core';
import { useStudio } from '../StudioContext';
import { PageHead } from '../PageHead';
import { ExportSyncChip } from '../results/ExportSyncChip';
import { StudioEmpty, StudioLoading } from '../StudioStates';

export type RadarData = ReturnType<typeof useRadarData> & { snapshot: ParsedSnapshot };

// Every Radar page: loads the export on screen, handles the empty and loading
// states and the platform switcher, then renders the page body.
export function RadarGate({ title, sub, children }: { title: string; sub: string; children: (d: RadarData) => ReactNode }) {
  const { userId, locale } = useStudio();
  const data = useRadarData(userId);
  const dc = getDashboardContent(locale);

  // The header stays put while the export loads, so switching between pages
  // of a section (Results > List and History) never shifts the layout.
  if (data.loading) return <><PageHead title={title} sub={sub} /><StudioLoading /></>;
  // Keep the header (and its tabs) on an empty device too: on a phone the tab
  // bar is the only way to reach History, where cloud exports can be restored.
  if (!data.snapshot) return <><PageHead title={title} sub={sub} /><StudioEmpty /></>;

  // The sync chip sits right under the switcher, for the export on screen.
  const switcher = (
    <div className="s-col s-sync-stack">
      <PlatformSwitcher options={allPlatforms} active={data.platform} onChange={data.switchPlatform}
        ariaLabel={dc.header.platformSwitcherLabel} empty={data.emptyPlatforms} />
      <ExportSyncChip snapshot={data.snapshot} records={data.snapshots} />
    </div>
  );
  return (
    <>
      <PageHead title={title} sub={sub} actions={switcher} />
      {data.emptyPlatforms.includes(data.platform)
        ? <PlatformEmptyPanel platform={data.platform} c={dc} />
        : children({ ...data, snapshot: data.snapshot })}
    </>
  );
}
