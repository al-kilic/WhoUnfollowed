'use server';

import { hash, verify } from '@node-rs/argon2';
import Stripe from 'stripe';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db/index';
import { users, cloudSnapshots, cloudMarks, syncSettings, profiles } from '@/lib/db/schema';
import { validateRequest, invalidateSession, createSession } from '@/lib/auth/session';
import { lucia } from '@/lib/auth/lucia';
import { MAX_PASSWORD_CHARS } from '@/lib/auth/passwordLimit';
import { MAX_MARKS_B64_CHARS } from '@/lib/sync/limits';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { ageDays, deletedPlan, reportAccountDeleted } from '@/lib/accountDeleted';
import { leaveReasonSchema } from '@ig-tracker/core';
import { churnSnapshot } from '@/lib/billing/churn';

const ARGON2_OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export type ChangePasswordErrorCode =
  | 'not_authenticated'
  | 'too_short'
  | 'account_not_found'
  | 'incorrect_password'
  | 'too_many_attempts'
  | 'sync_incomplete';

// Change the password for the logged-in user. The cloud-sync key is derived from
// the password, so the client first stages every synced export re-encrypted
// under the new key (stageReencrypted, same salt); they are swapped in here, in
// the same transaction as the password change, so the two never drift apart.
export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
  // Marks and stars, re-encrypted under the new key.
  marks?: { ciphertextB64: string; ivB64: string } | undefined;
}): Promise<{ ok: boolean; error?: ChangePasswordErrorCode }> {
  const { user } = await validateRequest();
  if (!user) return { ok: false, error: 'not_authenticated' as const };

  // Limits guessing the current password from a hijacked session.
  if (!checkRateLimit(`change-password:${user.id}`).allowed) {
    return { ok: false, error: 'too_many_attempts' as const };
  }

  if (!input.currentPassword || input.currentPassword.length > MAX_PASSWORD_CHARS) {
    return { ok: false, error: 'incorrect_password' as const };
  }
  if (!input.newPassword || input.newPassword.length < 8 || input.newPassword.length > MAX_PASSWORD_CHARS) {
    return { ok: false, error: 'too_short' as const };
  }

  const row = await db.query.users.findFirst({
    where: eq(users.id, user.id),
    columns: { passwordHash: true },
  });
  if (!row) return { ok: false, error: 'account_not_found' as const };

  const valid = await verify(row.passwordHash, input.currentPassword, ARGON2_OPTIONS);
  if (!valid) return { ok: false, error: 'incorrect_password' as const };

  const newHash = await hash(input.newPassword, ARGON2_OPTIONS);

  const marks = input.marks
    && typeof input.marks.ciphertextB64 === 'string' && input.marks.ciphertextB64.length <= MAX_MARKS_B64_CHARS
    && typeof input.marks.ivB64 === 'string' && input.marks.ivB64.length <= 64
    ? input.marks : null;

  const mine = and(eq(cloudSnapshots.userId, user.id), isNull(cloudSnapshots.deletedAt));
  const swapped = await db.transaction(async (tx) => {
    // Held until the end: uploads wait, then see the new key version.
    await tx.select({ v: syncSettings.keyVersion }).from(syncSettings).where(eq(syncSettings.userId, user.id)).for('update');
    const [unstaged] = await tx.select({ id: cloudSnapshots.id }).from(cloudSnapshots).where(and(mine, isNull(cloudSnapshots.pendingBlob))).limit(1);
    if (unstaged) return false;

    await tx.update(users).set({ passwordHash: newHash }).where(eq(users.id, user.id));
    await tx
      .update(cloudSnapshots)
      .set({ encryptedBlob: sql`pending_blob`, iv: sql`pending_iv`, pendingBlob: null, pendingIv: null })
      .where(mine);
    if (marks) {
      await tx
        .update(cloudMarks)
        .set({ encryptedBlob: Buffer.from(marks.ciphertextB64, 'base64'), iv: Buffer.from(marks.ivB64, 'base64'), revision: sql`${cloudMarks.revision} + 1`, updatedAt: new Date() })
        .where(eq(cloudMarks.userId, user.id));
    } else {
      // Nobody could re-encrypt them: devices upload their own again.
      await tx.delete(cloudMarks).where(eq(cloudMarks.userId, user.id));
    }
    // Devices holding the old key have to ask for the new password.
    await tx.update(syncSettings).set({ keyVersion: sql`${syncSettings.keyVersion} + 1` }).where(eq(syncSettings.userId, user.id));
    return true;
  });
  if (!swapped) return { ok: false, error: 'sync_incomplete' as const };

  // Signs out every other device; this one gets a fresh session.
  await lucia.invalidateUserSessions(user.id);
  await createSession(user.id);

  return { ok: true };
}

// Self-serve withdrawal for the Lifetime-purchase marketing opt-in. Sets
// marketingOptOutAt rather than clearing marketingOptIn/marketingOptInAt, so
// the consent record stays intact ("consented on X, withdrew on Y") instead
// of being overwritten.
export async function setMarketingOptOut(): Promise<{ ok: boolean }> {
  const { user } = await validateRequest();
  if (!user) return { ok: false };

  await db.update(profiles).set({ marketingOptIn: false, marketingOptOutAt: new Date() }).where(eq(profiles.userId, user.id));
  return { ok: true };
}

export async function deleteAccountAction(leaving?: unknown) {
  const { user, session } = await validateRequest();
  if (!user || !session) redirect('/login');
  // The optional "why are you leaving?" answer, and usage counts, for the
  // founder's note. Read before the rows go; never blocks the deletion.
  const why = leaveReasonSchema.safeParse(leaving ?? {});
  const usage = await churnSnapshot(user.id).catch(() => null);
  const extra = { reason: why.success ? why.data.reason : null, note: why.success ? why.data.note || null : null, setup: usage?.setup ?? 'never', aiActions: usage?.aiActions ?? 0 } as const;

  const profile = await db.query.profiles.findFirst({
    where: eq(profiles.userId, user.id),
  });
  // Read before the rows go: only the plan and the account's age are reported.
  const plan = deletedPlan(profile);
  const account = await db.query.users.findFirst({ where: eq(users.id, user.id), columns: { createdAt: true } });

  if (isStripeConfigured()) {
    if (profile?.stripeSubscriptionId) {
      const stripe = getStripe();
      try {
        await stripe.subscriptions.cancel(profile.stripeSubscriptionId);
      } catch (err) {
        // "Already canceled / no longer exists" is fine — anything else means
        // the subscription is still live, so stop rather than silently
        // deleting the account and losing the ID needed to fix billing later.
        const alreadyGone = err instanceof Stripe.errors.StripeError && err.code === 'resource_missing';
        if (!alreadyGone) throw err;
      }
    }
  }

  await invalidateSession(session.id);
  // Email-list rows not linked by user_id (created before signup) would
  // survive the cascade and keep sending reminder and wrap emails.
  const { deleteSubscriberRowsForUser } = await import('@/lib/reminders/store');
  await deleteSubscriberRowsForUser(user.id, user.email);
  // Cascade deletes handle profiles, sessions, cloud snapshots (encrypted blobs
  // live in Postgres, not on disk), sync_settings, email verifications,
  // password resets, feedback and unfollow plans.
  await db.delete(users).where(eq(users.id, user.id));
  await reportAccountDeleted(plan, ageDays(account?.createdAt), extra).catch(() => null);

  // The browser forgets its sync key, then leaves (HoldToDelete).
  return { ok: true as const };
}

// Turns "time to check again" reminder emails on or off for the logged-in
// account (see lib/reminders). Turning them on starts a fresh 2-week timer.
export async function setRemindersEnabled(on: boolean, locale: string): Promise<{ ok: boolean; nextAt?: string }> {
  const { user } = await validateRequest();
  if (!user) return { ok: false };
  const { enableReminders, disableRemindersForUser } = await import('@/lib/reminders/store');
  const { hasLocale } = await import('next-intl');
  const { routing } = await import('@/i18n/routing');
  if (!on) {
    await disableRemindersForUser(user.id, user.email);
    return { ok: true };
  }
  const { nextAt } = await enableReminders({
    email: user.email,
    source: 'account',
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    userId: user.id,
  });
  return { ok: true, nextAt: nextAt.toISOString() };
}
