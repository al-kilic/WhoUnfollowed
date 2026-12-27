import Dexie, { type Table } from 'dexie';
import type { Pace, ParsedSnapshot, Platform } from '@ig-tracker/core';
import { sampleGuardMiddleware } from '@/lib/sample/sampleGuard';
import { isSampleOn } from '@/lib/sample/sampleMode';

export interface SnapshotRecord {
  id?: number;
  label: string;
  exportedAt: number;
  savedAt: number;
  data: ParsedSnapshot;
  cloudId?: string; // UUID from cloud_snapshots table if synced
  // Other cloud copies of this same export (uploaded twice in the past).
  // Treated as already here, so cloud restore never adds them back.
  cloudAliases?: string[];
  // Sync bookkeeping: the cloud row's version this record matches, and when it
  // was last renamed or redated here.
  syncedAt?: number;
  editedAt?: number;
  // Ownership scoping so two people sharing a browser never see each other's
  // data. Exactly one of these is set for any record created after this field
  // was added: ownerUserId once someone is logged in, anonSessionId (cleared
  // when the tab/browser closes) while logged out. Records from before this
  // field existed have both undefined, see migrateLegacyOwnership in
  // useSnapshots.ts for the one-time backfill.
  ownerUserId?: string | null;
  anonSessionId?: string | null;
}

export type TriageState = 'not_a_fan' | 'let_it_slide' | 'done' | 'check_later' | 'deactivated';

export interface TriageRecord {
  id?: number;
  snapshotKey: number; // exportedAt timestamp
  username: string;
  state: TriageState;
  updatedAt: number;
}

// A starred account ("one of my people"): never suggested for unfollowing,
// flagged first if they leave. Pro, so always tied to a logged-in user.
export interface StarRecord {
  id?: number;
  owner: string; // user id
  platform: Platform;
  username: string;
  createdAt: number;
}

// The unfollow planner's saved plan and progress, one per user and platform.
// Usernames stay here, in this browser; the server only ever gets counts.
export interface PlanRecord {
  owner: string;
  platform: Platform;
  pace: Pace;
  // Nudge email setting; undefined on plans saved before emails existed (= weekly).
  cadence?: 'weekly' | 'daily' | 'off';
  batches: string[][];
  done: string[];
  createdAt: number;
  updatedAt: number;
}

// Photos for a planned post (Studio > Plan), resized in the browser. They stay
// in this browser and are never uploaded. key: see postPhotoKey.
export interface PostPhotoRecord {
  key: string;
  photos: Blob[];
  updatedAt: number;
}

// Ask coach conversations. Kept only in this browser; each question sends the
// last few turns to the coach for that one answer.
export interface ChatTurnRecord {
  role: 'user' | 'coach';
  text: string;
  deep?: boolean;
  followUps?: string[];
}
export interface ChatRecord {
  id: string;
  owner: string;
  title: string;
  turns: ChatTurnRecord[];
  updatedAt: number;
}

class IgTrackerDb extends Dexie {
  snapshots!: Table<SnapshotRecord, number>;
  triageStates!: Table<TriageRecord, number>;
  stars!: Table<StarRecord, number>;
  plans!: Table<PlanRecord, [string, Platform]>;
  postPhotos!: Table<PostPhotoRecord, string>;
  chats!: Table<ChatRecord, string>;

  constructor() {
    super('ig-tracker');
    this.version(1).stores({
      snapshots: '++id, exportedAt, savedAt',
    });
    this.version(2).stores({
      snapshots: '++id, exportedAt, savedAt',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
    });
    this.version(3).stores({
      snapshots: '++id, exportedAt, savedAt, cloudId',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
    });
    this.version(4).stores({
      snapshots: '++id, exportedAt, savedAt, cloudId, ownerUserId, anonSessionId',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
    });
    // v5: stars and unfollow plans (tools). Adds tables only, nothing to migrate.
    this.version(5).stores({
      snapshots: '++id, exportedAt, savedAt, cloudId, ownerUserId, anonSessionId',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
      stars: '++id, &[owner+platform+username], [owner+platform]',
      plans: '[owner+platform]',
    });
    // v6: photos for planned posts. Adds a table only, nothing to migrate.
    this.version(6).stores({
      snapshots: '++id, exportedAt, savedAt, cloudId, ownerUserId, anonSessionId',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
      stars: '++id, &[owner+platform+username], [owner+platform]',
      plans: '[owner+platform]',
      postPhotos: 'key',
    });
    // v7: Ask coach chats. Adds a table only, nothing to migrate.
    this.version(7).stores({
      snapshots: '++id, exportedAt, savedAt, cloudId, ownerUserId, anonSessionId',
      triageStates: '++id, [snapshotKey+username], snapshotKey',
      stars: '++id, &[owner+platform+username], [owner+platform]',
      plans: '[owner+platform]',
      postPhotos: 'key',
      chats: 'id, [owner+updatedAt]',
    });
    // Sample mode: nothing about the made-up account is ever stored.
    this.use(sampleGuardMiddleware(isSampleOn));
  }
}

export const db = new IgTrackerDb();
