import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { hash } from '@node-rs/argon2';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/lib/db/index';
import { users, passwordResets, syncSettings, cloudSnapshots, cloudMarks } from '@/lib/db/schema';
import { lucia } from '@/lib/auth/lucia';
import { sendEmail } from '@/lib/email/send';
import { passwordResetEmail } from '@/lib/email/templates';
import { localizedPathname } from '@/i18n/localizedPathname';
import type { AppLocale } from '@/i18n/routing';

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://whounfollowed.co';

// Keep argon2 params in sync with signup/login actions.
const ARGON2_OPTIONS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

// Always behaves the same whether or not the email exists, so the endpoint does
// not leak which addresses have accounts. Emails the reset link when it does.
export async function requestPasswordReset(email: string, locale: AppLocale = 'en'): Promise<void> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
    columns: { id: true },
  });
  if (!user) return;

  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  await db
    .insert(passwordResets)
    .values({ userId: user.id, tokenHash: hashToken(token), expiresAt })
    .onConflictDoUpdate({
      target: passwordResets.userId,
      set: { tokenHash: hashToken(token), expiresAt, createdAt: new Date() },
    });

  const resetPath = localizedPathname('/reset-password', locale);
  const resetUrl = `${APP_URL}${resetPath}?token=${token}`;
  const { subject, html, text } = passwordResetEmail(resetUrl, locale);
  await sendEmail({ to: email, subject, html, text });
}

// Consume a reset token and set the new password. Because the cloud-sync key is
// derived from the password, the old encryption key is now unrecoverable, so we
// rotate the sync salt and drop the (now-undecryptable) cloud snapshots. All
// sessions are invalidated so the old password's sessions cannot continue.
export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: 'invalid_or_expired_token' | 'weak_password' }> {
  if (!token) return { ok: false, error: 'invalid_or_expired_token' };
  if (newPassword.length < 8) return { ok: false, error: 'weak_password' };

  const row = await db.query.passwordResets.findFirst({
    where: eq(passwordResets.tokenHash, hashToken(token)),
  });
  if (!row || row.expiresAt.getTime() < Date.now()) {
    return { ok: false, error: 'invalid_or_expired_token' };
  }

  const userId = row.userId;
  const passwordHash = await hash(newPassword, ARGON2_OPTIONS);
  const newSalt = randomBytes(16).toString('base64');

  const used = await db.transaction(async (tx) => {
    // Taken first, so two requests with one link cannot both go through.
    const [mine] = await tx.delete(passwordResets).where(eq(passwordResets.tokenHash, hashToken(token))).returning({ id: passwordResets.userId });
    if (!mine) return false;

    // A valid reset link also proves email ownership.
    await tx
      .update(users)
      .set({ passwordHash, emailVerifiedAt: new Date() })
      .where(eq(users.id, userId));

    // Old cloud snapshots are encrypted under the old password's key and can no
    // longer be decrypted; remove them and rotate the salt for future syncs.
    await tx.delete(cloudSnapshots).where(eq(cloudSnapshots.userId, userId));
    await tx.delete(cloudMarks).where(eq(cloudMarks.userId, userId));
    await tx
      .insert(syncSettings)
      .values({ userId, passphraseSalt: newSalt })
      .onConflictDoUpdate({
        target: syncSettings.userId,
        set: { passphraseSalt: newSalt, passphraseSetAt: new Date(), keyVersion: sql`${syncSettings.keyVersion} + 1` },
      });

    return true;
  });
  if (!used) return { ok: false, error: 'invalid_or_expired_token' };

  // Invalidate every existing session for this user.
  await lucia.invalidateUserSessions(userId);

  return { ok: true };
}
