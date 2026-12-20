// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.

export class FileReadError extends Error {
  readonly code = 'FILE_READ' as const;
  constructor(cause?: unknown) {
    super(
      'Your browser could not read this file. If it is synced via iCloud, Google Drive, or ' +
        'another cloud service, make sure it has fully downloaded to your device, then try again.',
    );
    this.name = 'FileReadError';
    if (cause instanceof Error) this.cause = cause;
  }
}

export class InvalidZipError extends Error {
  readonly code = 'INVALID_ZIP' as const;
  constructor(cause?: unknown) {
    super('The file you uploaded is not a valid ZIP archive. Please try downloading it again from Instagram.');
    this.name = 'InvalidZipError';
    if (cause instanceof Error) this.cause = cause;
  }
}

// Non-identifying outline of an uploaded ZIP (no file names or contents), for
// diagnosing why an export lacks the files we need.
export interface ZipShape {
  fileCount: number;
  hasConnectionsFolder: boolean;
  hasMediaFolder: boolean;
  hasThreadsFolder: boolean;
  hasHtmlFiles: boolean;
  // Optional so diagnostics recorded before TikTok support still type-check.
  hasTikTokFiles?: boolean;
  // Instagram only: which list was missing, and whether a file with
  // follower/following in its name exists that the parser did not recognise
  // (the sign Meta renamed a file). Closed sets, never file names.
  missingList?: 'followers' | 'following' | 'both';
  oddFollowerFile?: boolean;
  oddFollowingFile?: boolean;
}

// Kept local (not imported from schemas) so errors.ts has no dependencies.
export type ExportPlatform = 'instagram' | 'threads' | 'tiktok';

export class MissingFilesError extends Error {
  readonly code = 'MISSING_FILES' as const;
  readonly platform: ExportPlatform;
  shape?: ZipShape;
  constructor(missing: string[], platform: ExportPlatform = 'instagram') {
    super(
      platform === 'tiktok'
        ? `Your TikTok export is missing the follower lists: ${missing.join(', ')}. ` +
            'Make sure "Activity" (or "All data") was included when requesting your data.'
        : `Your ${platform === 'threads' ? 'Threads' : 'Instagram'} export is missing required files: ${missing.join(', ')}. ` +
            'Make sure you selected "Followers and Following" when requesting your data, ' +
            'and that you chose JSON format.',
    );
    this.name = 'MissingFilesError';
    this.platform = platform;
  }
}

export class MixedFormatError extends Error {
  readonly code = 'MIXED_FORMAT' as const;
  constructor() {
    super(
      'Your export contains a mix of JSON and HTML files. ' +
        'Please re-download your Instagram data and choose a single format (JSON recommended).',
    );
    this.name = 'MixedFormatError';
  }
}

export class SchemaValidationError extends Error {
  readonly code = 'SCHEMA_VALIDATION' as const;
  // Closed-set reason for analytics (never the file name or raw detail).
  readonly reason: 'not_json' | 'shape_mismatch';
  // Which app's file failed, which of its files, and the validator's issue
  // code. All closed sets, so the cause of a "format changed" report can be
  // told apart without the file name or any of its content.
  readonly platform: ExportPlatform;
  readonly file: 'followers' | 'following' | 'tiktok' | 'other';
  readonly issue: 'invalid_type' | 'invalid_value' | 'invalid_format' | 'too_small' | 'too_big' | 'unrecognized_keys' | 'custom' | 'other' | 'none';
  constructor(filename: string, detail: string, platform: ExportPlatform = 'instagram', issueCode?: string) {
    super(
      `The file "${filename}" in your export has an unexpected format. ` +
        `Instagram may have changed their export structure. Detail: ${detail}`,
    );
    this.name = 'SchemaValidationError';
    this.reason = detail === 'File is not valid JSON' ? 'not_json' : 'shape_mismatch';
    this.platform = platform;
    // Judged on the base name: the folder is called followers_and_following.
    const base = filename.slice(filename.lastIndexOf('/') + 1);
    this.file = /user_data_tiktok/i.test(base) ? 'tiktok'
      : /^following/i.test(base) ? 'following'
      : /^followers/i.test(base) ? 'followers'
      : 'other';
    this.issue = issueCode === undefined ? 'none'
      : (['invalid_type', 'invalid_value', 'invalid_format', 'too_small', 'too_big', 'unrecognized_keys', 'custom'] as const).find((c) => c === issueCode) ?? 'other';
  }
}