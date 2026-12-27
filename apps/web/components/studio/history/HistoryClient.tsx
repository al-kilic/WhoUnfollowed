'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { es, pt } from 'date-fns/locale';
import type { Locale as DateFnsLocale } from 'date-fns';
import { Link, useRouter as useLocaleRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { useSnapshotStore } from '@/lib/store';
import { localCloudIds } from '@/lib/snapshotDedupe';
import { useSnapshotList, deleteSnapshot, updateSnapshotLabel, redateSnapshot, restoreSnapshot, claimAnonymousSnapshots, freeSnapshotLimit, type SnapshotRecord } from '@/hooks/useSnapshots';
import { useCloudSync } from '@/hooks/useCloudSync';
import { deleteCloudSnapshot, type CloudSnapshotMeta } from '@/app/api/sync/actions';
import { syncNow, useSyncStatus } from '@/lib/sync/engine';
import { UnlockSyncForm } from '@/components/sync/UnlockSyncForm';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { T } from '@/components/landing/tokens';
import { PLATFORM_NAME, snapshotPlatform, type Platform } from '@/lib/platform';
import { PlatformIcon } from '@/components/PlatformIcon';
import { exportLabel } from '@/lib/exportLabel';
import { platforms as allPlatforms } from '@ig-tracker/core';
import { PlatformSwitcher } from '@/components/PlatformSwitcher';
import { PlatformBadge } from '@/components/PlatformBadge';
import { Icon } from '@/components/landing/atoms';
import { trackUpgradeClick, trackFunnel } from '@/lib/analytics';
import { getHistoryContent, type HistoryContent } from './content';
import { PendingRevealBanner } from './PendingRevealBanner';

const UPSELL_CTA = {
  flexShrink: 0, fontSize: 13, fontWeight: 600, fontFamily: T.sans, color: T.onTeal, textDecoration: 'none',
  padding: '11px 20px', borderRadius: 10, background: T.teal, boxShadow: '0 8px 24px rgba(2,136,143,0.3)',
} as const;

const DATE_FNS_LOCALES: Partial<Record<AppLocale, DateFnsLocale>> = { es, pt };

interface HistoryClientProps {
  locale: AppLocale;
  userId: string | null;
  userEmail: string | null;
  isPro: boolean;
  subscriptionStatus: 'active' | 'grace' | 'cancelled' | 'none';
  gracePeriodEndsAt: string | null;
  // Rendered inside Studio (/app): no site nav, footer or page header, and
  // comparisons open in Studio.
  inStudio?: boolean;
  // Studio passes its upgrade sheet here, used instead of the pricing link.
  onUpgrade?: (() => void) | undefined;
}

export function HistoryClient({ locale, userId, userEmail, isPro, subscriptionStatus, gracePeriodEndsAt, inStudio = false, onUpgrade }: HistoryClientProps) {
  const c            = getHistoryContent(locale);
  const dateLocale   = DATE_FNS_LOCALES[locale];
  const localeRouter = useLocaleRouter();
  const setSnapshot  = useSnapshotStore(s => s.setSnapshot);
  const snapshots    = useSnapshotList(userId);
  const freeLimit    = freeSnapshotLimit(!!userId);
  const [deletingId, setDeletingId]     = useState<number | null>(null);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [compareBaseId, setCompareBase] = useState<number | null>(null);
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  // The filter only shows up once snapshots from both apps exist.
  const presentPlatforms = allPlatforms.filter(p => snapshots.some(s => snapshotPlatform(s.data) === p));
  const visibleSnapshots = platformFilter === 'all' || presentPlatforms.length < 2
    ? snapshots
    : snapshots.filter(s => snapshotPlatform(s.data) === platformFilter);
  const [syncingId, setSyncingId]       = useState<number | null>(null);
  const [showUnlock, setShowUnlock]     = useState(false);
  const [cloudList, setCloudList]       = useState<CloudSnapshotMeta[]>([]);
  const [restoringId, setRestoringId]   = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const { isUnlocked, unlockWithPassword, syncSnapshot, fetchSnapshot, listSnapshots, error: syncError, state: syncState } = useCloudSync();

  const autoSync = useSyncStatus((s) => s.auto);
  const syncPhase = useSyncStatus((s) => s.phase);

  // Cloud snapshot metadata (label, date) isn't encrypted, so this can load
  // before sync is unlocked — only the actual restore needs the key.
  useEffect(() => {
    if (!userEmail || !isPro) return;
    if (syncPhase !== 'syncing') listSnapshots().then(setCloudList);
  }, [userEmail, isPro, listSnapshots, syncPhase]);

  // If this account just logged in/signed up in the same browser session that
  // uploaded anonymously, claim that anonymous data as theirs now. No-op if
  // there's nothing unclaimed for this session, safe to run on every mount.
  useEffect(() => {
    if (userId) claimAnonymousSnapshots(userId);
  }, [userId]);

  // Snapshots that exist in the cloud but not in this browser's local history
  // yet (a different browser/device uploaded them, or local storage was
  // cleared here). This is what makes "sync" actually sync both ways.
  const localIds = localCloudIds(snapshots);
  const cloudOnly = cloudList.filter(c => !localIds.has(c.id));

  function handleView(record: SnapshotRecord) {
    setSnapshot(record.data);
    localeRouter.push(inStudio ? '/app/results' : '/results');
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    setDeleteFailed(false);
    const record = snapshots.find(s => s.id === id);
    // With sync on, deleting means everywhere: a copy left in the cloud would
    // only come straight back.
    if (autoSync && record?.cloudId) {
      for (const cloudId of [record.cloudId, ...(record.cloudAliases ?? [])]) {
        if (!(await deleteCloudSnapshot(cloudId).catch(() => ({ ok: false }))).ok) { setDeletingId(null); setDeleteFailed(true); return; }
      }
    }
    await deleteSnapshot(id, userId);
    if (record && useSnapshotStore.getState().currentSnapshot === record.data) useSnapshotStore.getState().clearSnapshot();
    setDeletingId(null);
  }

  function handleCompare(baseId: number, targetId: number) {
    const base   = snapshots.find(s => s.id === baseId);
    const target = snapshots.find(s => s.id === targetId);
    if (!base || !target) return;
    const [old, cur] = base.exportedAt <= target.exportedAt ? [base, target] : [target, base];
    localeRouter.push(`${inStudio ? '/app/history/compare' : '/diff'}?old=${old.id}&current=${cur.id}`);
  }

  async function handleSync(record: SnapshotRecord) {
    if (record.id == null) return;
    if (!userEmail) return; // not logged in — button shouldn't appear
    if (!isPro) return;    // not pro — button shouldn't appear
    if (!isUnlocked) {
      setShowUnlock(true);
      return;
    }
    setSyncingId(record.id);
    if (await syncSnapshot(record)) {
      trackFunnel('Snapshot Saved', { storage: 'cloud' });
      if (userId) void syncNow(userId);
    }
    setSyncingId(null);
  }

  async function handleUnlock(password: string) {
    return unlockWithPassword(password);
  }

  async function handleRestore(meta: CloudSnapshotMeta) {
    setRestoreError(null);
    if (!userId) return; // cloud restore always requires being logged in
    if (!isUnlocked) {
      setShowUnlock(true);
      return;
    }
    setRestoringId(meta.id);
    const data = await fetchSnapshot(meta.id);
    if (data) {
      await restoreSnapshot(data, meta.label, meta.exportedAt, meta.id, userId);
      trackFunnel('Snapshot Saved', { storage: 'cloud' });
    } else {
      setRestoreError(c.restoreError(meta.label));
    }
    setRestoringId(null);
  }

  const slotsUsed = snapshots.length;
  const slotsLeft = freeLimit - slotsUsed;

  return (
    <div style={inStudio ? undefined : { minHeight: '100vh', background: T.bg, color: T.ink, fontFamily: T.sans }}>
      {!inStudio && <SiteHeader />}

      {subscriptionStatus === 'grace' && gracePeriodEndsAt && (
        <div style={{ background: 'rgba(168,75,47,0.08)', borderBottom: '1px solid rgba(168,75,47,0.2)', padding: '12px 24px', textAlign: 'center' }}>
          <span style={{ fontSize: 13, color: T.terra }}>
            {c.graceWarning(new Date(gracePeriodEndsAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}{' '}
            <Link href="/pricing" style={{ color: T.terra, fontWeight: 600 }}>{c.resubscribe}</Link>
          </span>
        </div>
      )}

      <main className={inStudio ? undefined : 'px-4 sm:px-8 py-10 sm:py-12'} style={inStudio ? undefined : { maxWidth: 800, margin: '0 auto' }}>
        <PendingRevealBanner locale={locale} isPro={isPro} snapshotIds={snapshots.flatMap(s => (s.id != null ? [s.id] : []))} />
        {/* Header (Studio has its own) */}
        {!inStudio && <div style={{ marginBottom: 40 }}>
          <div style={{ fontSize: 11, color: T.tealMid, fontFamily: T.mono, letterSpacing: '0.14em', marginBottom: 12 }}>{c.eyebrow}</div>
          <h1 style={{ fontFamily: T.serif, fontSize: 'clamp(36px, 5vw, 52px)', fontWeight: 400, lineHeight: 1.05, letterSpacing: '-0.03em', color: T.ink }}>
            {c.headline}
          </h1>
          <p style={{ fontSize: 15, color: T.inkDim, marginTop: 10 }}>
            {c.subhead}
          </p>
        </div>}

        {/* Slot indicator */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', borderRadius: 12,
          background: (!isPro && slotsLeft === 0) ? 'rgba(168,75,47,0.06)' : 'var(--t-surface1)',
          border: `1px solid ${(!isPro && slotsLeft === 0) ? 'rgba(168,75,47,0.25)' : 'var(--t-border1)'}`,
          marginBottom: 28,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isPro ? (
              <span style={{ fontSize: 13, color: T.inkDim, fontFamily: T.mono }}>
                {c.slotsSavedUnlimited(slotsUsed)}
              </span>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6 }}>
                  {Array.from({ length: freeLimit }).map((_, i) => (
                    <div key={i} style={{ width: 28, height: 8, borderRadius: 4, background: i < slotsUsed ? T.tealMid : 'var(--t-border2)', transition: 'background 0.3s' }} />
                  ))}
                </div>
                <span style={{ fontSize: 13, color: T.inkDim, fontFamily: T.mono }}>
                  {c.slotsUsedOfFree(slotsUsed, freeLimit)}
                </span>
              </>
            )}
          </div>
          {(isPro || slotsLeft > 0) ? (
            <Link href="/" style={{
              fontSize: 13, fontWeight: 600, fontFamily: T.sans,
              color: T.onTeal, textDecoration: 'none',
              display: 'inline-flex', alignItems: 'center', gap: 7,
              padding: '8px 16px', borderRadius: 10,
              background: T.teal, border: `1px solid rgba(2,136,143,0.5)`,
            }}>
              <Icon.upload size={13} color={T.cream} />
              {c.addNewSnapshot}
            </Link>
          ) : (
            <span style={{ fontSize: 12, color: T.terra, fontFamily: T.mono }}>{c.upgradeForUnlimited}</span>
          )}
        </div>

        {/* Pro upsell: compare + multi-snapshot tracking */}
        {!isPro && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
            padding: '18px 20px', borderRadius: 12, marginBottom: 28,
            background: 'linear-gradient(180deg, rgba(2,136,143,0.10), rgba(2,136,143,0.03))',
            border: '1px solid rgba(2,136,143,0.25)',
          }}>
            <div style={{ flex: 1, minWidth: 240 }}>
              <div style={{ fontSize: 10, fontFamily: T.mono, letterSpacing: '0.14em', color: T.tealLight, textTransform: 'uppercase', marginBottom: 6 }}>{c.proUpsellEyebrow}</div>
              <div style={{ fontFamily: T.serif, fontSize: 19, color: T.ink, marginBottom: 6, letterSpacing: '-0.01em' }}>{c.proUpsellTitle}</div>
              <p style={{ fontSize: 13, color: T.inkDim, lineHeight: 1.5, margin: 0 }}>
                {c.proUpsellBody}
              </p>
            </div>
            {onUpgrade ? (
              <button type="button" onClick={onUpgrade} style={{ ...UPSELL_CTA, border: 0, cursor: 'pointer' }}>{c.unlockCompare}</button>
            ) : (
            <Link href="/pricing" onClick={() => trackUpgradeClick('history-compare')} style={UPSELL_CTA}>
              {c.unlockCompare}
            </Link>
            )}
          </div>
        )}

        {/* Cloud sync unlock */}
        {showUnlock && !isUnlocked && (
          <div style={{ padding: '16px 20px', borderRadius: 12, background: 'var(--t-surface1)', border: '1px solid var(--t-border1)', marginBottom: 20 }}>
            <UnlockSyncForm onUnlock={async (p) => { const ok = await handleUnlock(p); if (ok) setShowUnlock(false); return ok; }} />
          </div>
        )}

        {/* Cloud sync error — surfaced so failures aren't silent */}
        {syncError && syncState !== 'loading' && (
          <div role="alert" style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(168,75,47,0.08)', border: '1px solid rgba(168,75,47,0.3)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="9" stroke={T.terra} strokeWidth="1.6" />
              <path d="M12 7 V13 M12 16 V16.5" stroke={T.terra} strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <span style={{ fontSize: 13, color: T.terra }}>{c.cloudSyncFailed(syncError)}</span>
          </div>
        )}

        {/* Cloud-only snapshots: exist in cloud storage but not in this browser yet */}
        {cloudOnly.length > 0 && (
          <div style={{ padding: '18px 20px', borderRadius: 14, background: 'rgba(2,136,143,0.05)', border: '1px solid rgba(2,136,143,0.2)', marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Icon.shield size={14} color={T.tealMid} />
              <span style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>
                {c.cloudOnlyHeader(cloudOnly.length)}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {cloudOnly.map(meta => (
                <div key={meta.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 14px', borderRadius: 10, background: 'var(--t-surface1)', border: '1px solid var(--t-border1)' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14, color: T.ink, marginBottom: 2 }}>{meta.label}</div>
                    <div style={{ fontSize: 11, color: T.inkMute, fontFamily: T.mono }}>{format(new Date(meta.exportedAt * 1000), 'PP', dateLocale && { locale: dateLocale })}</div>
                  </div>
                  <button
                    onClick={() => handleRestore(meta)}
                    disabled={restoringId === meta.id}
                    style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: '1px solid rgba(2,136,143,0.35)', background: 'rgba(2,136,143,0.1)', color: T.tealMid, fontSize: 12, fontWeight: 600, cursor: restoringId === meta.id ? 'not-allowed' : 'pointer', fontFamily: T.sans, opacity: restoringId === meta.id ? 0.6 : 1 }}
                  >
                    {restoringId === meta.id ? c.restoring : c.restoreBtn}
                  </button>
                </div>
              ))}
            </div>
            {restoreError && (
              <div style={{ marginTop: 10, fontSize: 12, color: T.terra }}>{restoreError}</div>
            )}
          </div>
        )}

        {/* Empty state */}
        {snapshots.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '80px 40px', borderRadius: 20, border: '1px dashed var(--t-border2)', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--t-surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke={T.inkMute} strokeWidth="1.5"/>
                <path d="M8 2 V6 M16 2 V6 M3 10 H21" stroke={T.inkMute} strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <div style={{ fontFamily: T.serif, fontSize: 22, color: T.ink, marginBottom: 6 }}>{c.emptyTitle}</div>
              <div style={{ fontSize: 14, color: T.inkDim }}>{c.emptyBody}</div>
            </div>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 22px', borderRadius: 10, background: T.teal, color: T.onTeal, fontSize: 13, fontWeight: 600, textDecoration: 'none', fontFamily: T.sans }}>
              <Icon.upload size={14} color={T.cream} />{c.uploadZip}
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {presentPlatforms.length > 1 && (
              <div>
                <PlatformSwitcher
                  options={['all', ...allPlatforms] as const}
                  active={platformFilter}
                  onChange={setPlatformFilter}
                  ariaLabel={c.platformFilterLabel}
                  allLabel={c.platformFilterAll}
                />
              </div>
            )}
            {deleteFailed && <p role="alert" style={{ margin: 0, fontSize: 13, color: T.terra }}>{c.deleteFailed}</p>}
            {visibleSnapshots.map(record => (
              <SnapshotCard
                key={record.id}
                record={record}
                allSnapshots={snapshots}
                compareBaseId={compareBaseId}
                isDeleting={deletingId === record.id}
                isSyncing={syncingId === record.id}
                userId={userId}
                userEmail={userEmail}
                isPro={isPro}
                c={c}
                dateLocale={dateLocale}
                onView={() => handleView(record)}
                onDelete={() => record.id != null && handleDelete(record.id)}
                onSetCompareBase={() => setCompareBase(compareBaseId === record.id ? null : (record.id ?? null))}
                onCompareWith={(targetId) => record.id != null && handleCompare(record.id, targetId)}
                onSync={() => handleSync(record)}
              />
            ))}
          </div>
        )}
      </main>

      {!inStudio && <SiteFooter />}
    </div>
  );
}

// ─── Snapshot card ────────────────────────────────────────────────────────────

interface CardProps {
  record: SnapshotRecord;
  allSnapshots: SnapshotRecord[];
  compareBaseId: number | null;
  isDeleting: boolean;
  isSyncing: boolean;
  userId: string | null;
  userEmail: string | null;
  isPro: boolean;
  c: HistoryContent;
  dateLocale: DateFnsLocale | undefined;
  onView: () => void;
  onDelete: () => void;
  onSetCompareBase: () => void;
  onCompareWith: (targetId: number) => void;
  onSync: () => void;
}

// Auto-made labels in the reader's language (see lib/exportLabel.ts).
const shownLabel = (record: SnapshotRecord, _c: unknown, dateLocale: DateFnsLocale | undefined): string =>
  exportLabel(record, (dateLocale?.code ?? 'en') as AppLocale);

function SnapshotCard({ record, allSnapshots, compareBaseId, isDeleting, isSyncing, userId: _userId, userEmail, isPro, c, dateLocale, onView, onDelete, onSetCompareBase, onCompareWith, onSync }: CardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const autoSync = useSyncStatus((s) => s.auto);
  const [editing, setEditing] = useState(false);
  const [editLabel, setEditLabel] = useState(() => shownLabel(record, c, dateLocale));
  const [editDate, setEditDate] = useState(() => {
    const d = new Date(record.exportedAt * 1000);
    return d.toISOString().slice(0, 10);
  });
  const isCompareBase = compareBaseId === record.id;

  async function saveEdit() {
    if (record.id == null) return;
    // The field shows the day in UTC. Same day or an emptied field means the
    // date was not changed: renaming must not move it.
    const shownDay = new Date(record.exportedAt * 1000).toISOString().slice(0, 10);
    const newExportedAt = editDate && editDate !== shownDay ? Math.floor(new Date(editDate + 'T12:00:00Z').getTime() / 1000) : record.exportedAt;
    const labelChanged = editLabel.trim() !== shownLabel(record, c, dateLocale);
    const dateChanged = newExportedAt !== record.exportedAt;
    if (labelChanged) await updateSnapshotLabel(record.id, editLabel.trim() || record.label, _userId);
    if (dateChanged) await redateSnapshot(record.id, record.exportedAt, newExportedAt, _userId);
    setEditing(false);
  }
  // Only snapshots from the same platform can be compared with this one.
  const platform      = snapshotPlatform(record.data);
  const others        = allSnapshots.filter(s => s.id !== record.id && snapshotPlatform(s.data) === platform);
  const compareBase   = compareBaseId == null ? undefined : allSnapshots.find(s => s.id === compareBaseId);
  const canCompareWithBase = compareBase != null && snapshotPlatform(compareBase.data) === platform;
  const followers     = record.data.followers.length;
  const following     = record.data.following.length;
  const followerSet   = new Set(record.data.followers.map(f => f.username));
  const nonFollowers  = record.data.following.filter(f => !followerSet.has(f.username)).length;

  return (
    <div style={{
      padding: '20px 24px', borderRadius: 16,
      background: isCompareBase ? 'rgba(2,136,143,0.06)' : 'var(--t-surface1)',
      border: `1px solid ${isCompareBase ? 'rgba(2,136,143,0.3)' : 'var(--t-border1)'}`,
      transition: 'all 0.2s',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', flex: 1, minWidth: 0 }}>
          {/* The platform's own mark, so Instagram, Threads and TikTok exports are easy to tell apart. */}
          <div className={`s-pfmark pf-${platform}`} title={PLATFORM_NAME[platform]}>
            <PlatformIcon platform={platform} size={19} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            {editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  autoFocus
                  value={editLabel}
                  onChange={e => setEditLabel(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') void saveEdit(); if (e.key === 'Escape') setEditing(false); }}
                  style={{ fontFamily: T.sans, fontSize: 14, padding: '6px 10px', borderRadius: 8, border: '1px solid rgba(2,136,143,0.4)', background: 'var(--t-surface2)', color: T.ink, outline: 'none', width: '100%', boxSizing: 'border-box' }}
                  placeholder={c.snapshotNamePlaceholder}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: T.inkMute, fontFamily: T.mono, flexShrink: 0 }}>{c.exportDateLabel}</span>
                  <input
                    type="date"
                    value={editDate}
                    onChange={e => setEditDate(e.target.value)}
                    style={{ fontFamily: T.mono, fontSize: 12, padding: '4px 8px', borderRadius: 7, border: '1px solid rgba(2,136,143,0.3)', background: 'var(--t-surface2)', color: T.ink, outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => void saveEdit()} style={{ padding: '5px 14px', borderRadius: 8, border: 'none', background: T.teal, color: T.onTeal, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: T.sans }}>{c.save}</button>
                  <button onClick={() => { setEditing(false); setEditLabel(shownLabel(record, c, dateLocale)); }} style={{ padding: '5px 14px', borderRadius: 8, border: '1px solid var(--t-border3)', background: 'transparent', color: T.inkDim, fontSize: 12, cursor: 'pointer', fontFamily: T.sans }}>{c.editCancel}</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontFamily: T.serif, fontSize: 19, color: T.ink, letterSpacing: '-0.01em' }}>{shownLabel(record, c, dateLocale)}</span>
                  <PlatformBadge platform={platform} />
                  {record.cloudId && isPro ? (
                    <span style={{ fontSize: 11, fontFamily: T.sans, fontWeight: 500, color: T.tealMid, background: 'rgba(2,136,143,0.1)', border: '1px solid rgba(2,136,143,0.25)', borderRadius: 5, padding: '2px 7px' }}>{c.syncedBadge}</span>
                  ) : (
                    <span style={{ fontSize: 11, fontFamily: T.sans, fontWeight: 500, color: T.inkMute, background: 'var(--t-surface2)', border: '1px solid var(--t-border2)', borderRadius: 5, padding: '2px 7px' }}>{c.deviceBadge}</span>
                  )}
                </div>
                <div style={{ fontSize: 12, color: T.inkMute, fontFamily: T.mono }}>
                  {c.followersFollowingExport(
                    followers.toLocaleString(dateLocale?.code ?? 'en'),
                    following.toLocaleString(dateLocale?.code ?? 'en'),
                    format(new Date(record.exportedAt * 1000), 'PP', dateLocale && { locale: dateLocale }),
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: T.serif, fontSize: 26, color: T.tealLight, letterSpacing: '-0.02em', lineHeight: 1 }}>{nonFollowers.toLocaleString(dateLocale?.code ?? 'en')}</div>
          <div style={{ fontSize: 10, color: T.inkMute, fontFamily: T.mono, letterSpacing: '0.06em', marginTop: 2 }}>{c.nonFollowersLabel}</div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        <button onClick={onView} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid var(--t-border3)', background: 'transparent', color: T.ink, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: T.sans }}>
          {c.viewResults}
        </button>
        {!editing && (
          <button onClick={() => setEditing(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid var(--t-border3)', background: 'transparent', color: T.inkDim, fontSize: 12, cursor: 'pointer', fontFamily: T.sans }}>
            {c.renameRedate}
          </button>
        )}
        {!record.cloudId && !userEmail && (
          <Link href="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid var(--t-border3)', background: 'transparent', color: T.inkDim, fontSize: 12, fontFamily: T.sans, textDecoration: 'none' }}>
            {c.logInToSync}
          </Link>
        )}
        {!record.cloudId && userEmail && !isPro && (
          <Link href="/pricing" onClick={() => trackUpgradeClick('history-sync')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(168,75,47,0.3)', background: 'transparent', color: T.terra, fontSize: 12, fontFamily: T.sans, textDecoration: 'none' }}>
            {c.upgradeToSync}
          </Link>
        )}
        {!record.cloudId && userEmail && isPro && (
          <button
            onClick={onSync}
            disabled={isSyncing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid rgba(2,136,143,0.3)', background: 'transparent', color: T.tealMid, fontSize: 12, cursor: isSyncing ? 'not-allowed' : 'pointer', fontFamily: T.sans, opacity: isSyncing ? 0.6 : 1 }}
          >
            {isSyncing ? c.syncing : c.syncToCloud}
          </button>
        )}

        {!isCompareBase && others.length > 0 ? (
          compareBaseId == null || !canCompareWithBase ? (
            <button onClick={onSetCompareBase} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: '1px solid var(--t-border3)', background: 'transparent', color: T.inkDim, fontSize: 12, cursor: 'pointer', fontFamily: T.sans }}>
              {c.compare}
            </button>
          ) : (
            <button onClick={() => onCompareWith(compareBaseId)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 8, border: `1px solid rgba(2,136,143,0.4)`, background: 'rgba(2,136,143,0.08)', color: T.tealLight, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: T.sans }}>
              {c.compareWithSelected}
            </button>
          )
        ) : isCompareBase ? (
          <span style={{ fontSize: 12, color: T.tealLight, fontFamily: T.mono }}>{c.selectedPickAnother}</span>
        ) : null}

        <div style={{ marginLeft: 'auto' }}>
          {confirmDelete ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: T.inkDim }}>{autoSync && record.cloudId ? c.deleteEverywhereConfirm : c.deleteConfirm}</span>
              <button onClick={() => setConfirmDelete(false)} style={{ padding: '6px 12px', borderRadius: 7, border: '1px solid var(--t-border3)', background: 'transparent', color: T.inkDim, fontSize: 12, cursor: 'pointer', fontFamily: T.sans }}>{c.cancel}</button>
              <button onClick={onDelete} disabled={isDeleting} style={{ padding: '6px 12px', borderRadius: 7, border: `1px solid rgba(168,75,47,0.4)`, background: 'rgba(168,75,47,0.12)', color: T.terra, fontSize: 12, fontWeight: 600, cursor: isDeleting ? 'not-allowed' : 'pointer', fontFamily: T.sans }}>
                {isDeleting ? c.deleting : c.deleteBtn}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              aria-label={c.deleteAriaLabel(shownLabel(record, c, dateLocale))}
              style={{ padding: '8px', borderRadius: 8, border: 'none', background: 'transparent', color: T.inkMute, cursor: 'pointer', display: 'flex' }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = T.terra; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = T.inkMute; }}
            >
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path d="M2 4 H13 M5 4 V2.5 A0.5 0.5 0 0 1 5.5 2 H9.5 A0.5 0.5 0 0 1 10 2.5 V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                <path d="M4 4 L5 13 H10 L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
