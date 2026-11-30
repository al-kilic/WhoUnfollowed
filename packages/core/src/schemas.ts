// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

import { z } from './zodConfig';

export const stringListItemSchema = z.object({
  // Tolerant on purpose: a missing href or timestamp key used to fail the whole
  // file. The parser rebuilds the profile link from the username instead.
  href: z.string().nullish(),
  value: z.string().nullish(),
  // Real exports have shown `null` here (in addition to the documented `0`)
  // for accounts with no recorded follow time — see entryToAccount in parser.ts.
  timestamp: z.number().nullish(),
});

export const relationshipEntrySchema = z.object({
  title: z.string().nullish(),
  media_list_data: z.array(z.unknown()).optional(),
  // A strict tuple-of-exactly-1 used to be required here, but a real Instagram
  // export can contain a zero-length string_list_data for an account Instagram
  // has since removed/deactivated (no resolvable profile info left) — that
  // used to fail the *entire* file's validation over one placeholder entry.
  // Accept 0 or 1 items; parser.ts's entryToAccount skips the empty ones.
  // Missing key treated like an empty list; extra items are ignored (first wins).
  string_list_data: z.array(stringListItemSchema).default([]),
}).refine(e => e.title != null || e.string_list_data.length > 0, {
  // An entry with neither a title nor any data is a different structure
  // entirely, not a placeholder. Fail loudly instead of parsing to nothing.
  message: 'Entry has no title and no string_list_data',
});

export const followersFileSchema = z.array(relationshipEntrySchema);

export const followingFileSchema = z.object({
  relationships_following: z.array(relationshipEntrySchema),
});

// Threads exports (the `threads/` folder of a Meta "Download your information"
// ZIP) use the same entry shape as Instagram, but both files are wrapped in an
// object, including followers (Instagram's followers file is a bare array).
export const threadsFollowersFileSchema = z.object({
  text_post_app_text_post_app_followers: z.array(relationshipEntrySchema),
});

export const threadsFollowingFileSchema = z.object({
  text_post_app_text_post_app_following: z.array(relationshipEntrySchema),
});

export const threadsRecentlyUnfollowedFileSchema = z.object({
  text_post_app_text_post_app_unfollowed_users: z.array(relationshipEntrySchema),
});

export const platforms = ['instagram', 'threads', 'tiktok'] as const;
export const platformSchema = z.enum(platforms);

export const accountSchema = z.object({
  username: z.string(),
  href: z.string(),
  followedAt: z.number().nullable(),
});

// label_values format — used by pending_follow_requests.json, recently_unfollowed_profiles.json
export const labelValuesEntrySchema = z.object({
  timestamp: z.number().optional(),
  label_values: z.array(z.object({ label: z.string(), value: z.string() })),
  fbid: z.string().optional(),
});

export const labelValuesFileSchema = z.array(labelValuesEntrySchema);

// Legacy wrapper schemas (kept for future-proofing / older export formats)
export const pendingRequestsFileSchema = z.object({
  relationships_follow_requests_sent: z.array(relationshipEntrySchema),
});

export const recentlyUnfollowedFileSchema = z.object({
  relationships_unfollowed_users: z.array(relationshipEntrySchema),
});

export const parsedSnapshotSchema = z.object({
  exportedAt: z.number(),
  followers: z.array(accountSchema),
  following: z.array(accountSchema),
  pendingRequests: z.array(accountSchema).optional(),
  recentlyUnfollowed: z.array(accountSchema).optional(),
  // Which export format this snapshot was parsed from. HTML exports don't
  // include follow timestamps, so the UI can use this to explain why some
  // data (follow age, growth trends) may be missing. Optional so older
  // snapshots already saved in a user's IndexedDB (from before this field
  // existed) still validate.
  format: z.enum(['json', 'html']).optional(),
  // Which app the export came from. Optional for the same reason as `format`:
  // snapshots saved before Threads support existed have no value and are
  // always Instagram. Read it through snapshotPlatform(), never directly.
  platform: platformSchema.optional(),
});

export function snapshotPlatform(snapshot: Pick<ParsedSnapshot, 'platform'>): Platform {
  return snapshot.platform ?? 'instagram';
}

export const feedbackSentiments = ['angry', 'sad', 'neutral', 'happy', 'delighted'] as const;

export const feedbackSchema = z.object({
  sentiment: z.enum(feedbackSentiments),
  reason: z.string().trim().max(200).optional(),
  comment: z.string().trim().max(1000).optional(),
  page: z.string().trim().max(200),
});

export type FeedbackSentiment = (typeof feedbackSentiments)[number];
export type FeedbackInput = z.infer<typeof feedbackSchema>;

// Which surface a contact/quick-feedback message came from: the dedicated
// /contact page's form, or the lightweight floating widget on the homepage.
export const contactSources = ['contact_page', 'homepage_widget'] as const;

// The homepage feedback widget: a type, the note, and optional extras. The
// founder gets it in English (fixed labels; the note translated server-side).
export const siteFeedbackTypes = ['bug', 'idea', 'confusing', 'missing', 'praise'] as const;
export const siteFeedbackSchema = z.object({
  type: z.enum(siteFeedbackTypes),
  message: z.string().trim().min(1).max(2000),
  rating: z.number().int().min(1).max(5).optional(),
  where: z.string().trim().max(200).optional(),
  email: z.string().trim().toLowerCase().email().max(320).optional(),
  locale: z.enum(['en', 'es', 'pt']),
});
export type SiteFeedbackType = (typeof siteFeedbackTypes)[number];
export type SiteFeedbackInput = z.infer<typeof siteFeedbackSchema>;

export const contactMessageSchema = z.object({
  name: z.string().trim().max(120).optional(),
  // Optional here: the homepage widget allows an anonymous note with no
  // reply expected. The /contact page's own form makes it required in its
  // client-side validation before the request is even sent.
  email: z.string().trim().toLowerCase().email().max(320).optional(),
  message: z.string().trim().min(1).max(2000),
  topic: z.string().trim().max(60).optional(),
  source: z.enum(contactSources),
  page: z.string().trim().max(200).optional(),
});

export type ContactSource = (typeof contactSources)[number];
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

// Where an email address was handed over for reminder emails or the Creator
// AI waitlist. Kept in the schema so the API rejects anything else.
export const emailOptInSources = [
  'results',
  'snapshot-limit',
  'reveal',
  'welcome',
  'creator-ai-waitlist',
] as const;

export const emailOptInSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  source: z.enum(emailOptInSources),
  locale: z.enum(['en', 'es', 'pt']).optional(),
  // Must be an explicit true from the form, never inferred.
  consent: z.literal(true),
});

export type EmailOptInSource = (typeof emailOptInSources)[number];
export type EmailOptInInput = z.infer<typeof emailOptInSchema>;

// Unfollow planner progress sent to the server for the nudge email. Counts
// and settings only; the accounts in the plan never leave the browser.
export const plannerCadences = ['weekly', 'daily', 'off'] as const;

export const plannerSyncSchema = z.object({
  platform: platformSchema,
  total: z.number().int().min(0).max(100_000),
  done: z.number().int().min(0).max(100_000),
  perDay: z.number().int().min(1).max(500),
  cadence: z.enum(plannerCadences),
  locale: z.enum(['en', 'es', 'pt']).optional(),
}).refine(v => v.done <= v.total, { message: 'done exceeds total' });

export type PlannerSyncInput = z.infer<typeof plannerSyncSchema>;

export type StringListItem = z.infer<typeof stringListItemSchema>;
export type RelationshipEntry = z.infer<typeof relationshipEntrySchema>;
export type FollowersFile = z.infer<typeof followersFileSchema>;
export type FollowingFile = z.infer<typeof followingFileSchema>;
export type Account = z.infer<typeof accountSchema>;
export type ParsedSnapshot = z.infer<typeof parsedSnapshotSchema>;
export type PendingRequestsFile = z.infer<typeof pendingRequestsFileSchema>;
export type RecentlyUnfollowedFile = z.infer<typeof recentlyUnfollowedFileSchema>;
export type LabelValuesEntry = z.infer<typeof labelValuesEntrySchema>;
export type Platform = z.infer<typeof platformSchema>;
export type LabelValuesFile = z.infer<typeof labelValuesFileSchema>;