import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db/index';
import { aiProfiles } from '@/lib/db/schema';

// Unsubscribe link for the weekly brief email, with no login and no stored
// token: the token is the member id plus an HMAC of it. The key is derived
// from CRON_SECRET (always set where the cron sends email) with its own label,
// so the signature can't be reused for anything else. Rotating CRON_SECRET
// only breaks the unsubscribe links in emails already sent.

const PREFIX = 'b1';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function sign(userId: string, secret: string): string {
  return createHmac('sha256', secret).update(`brief-unsubscribe:${userId}`).digest('base64url').slice(0, 32);
}

export function briefUnsubscribeToken(userId: string, secret: string | undefined = process.env.CRON_SECRET): string | null {
  if (!secret) return null;
  return `${PREFIX}.${userId}.${sign(userId, secret)}`;
}

export function verifyBriefToken(token: string, secret: string | undefined = process.env.CRON_SECRET): string | null {
  if (!secret) return null;
  const [prefix, userId, sig] = token.split('.');
  if (prefix !== PREFIX || !userId || !sig || !UUID_RE.test(userId)) return null;
  const want = Buffer.from(sign(userId, secret));
  const got = Buffer.from(sig);
  return want.length === got.length && timingSafeEqual(want, got) ? userId : null;
}

// Turns the brief email off (same switch as You > Settings > Notifications).
export async function disableBriefByToken(token: string): Promise<boolean> {
  const userId = verifyBriefToken(token);
  if (!userId) return false;
  const rows = await db.update(aiProfiles).set({ briefEmail: false }).where(eq(aiProfiles.userId, userId)).returning({ userId: aiProfiles.userId });
  return rows.length > 0;
}
