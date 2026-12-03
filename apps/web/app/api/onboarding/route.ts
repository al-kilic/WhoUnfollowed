import { NextResponse } from 'next/server';
import { onboardingSchema, onboardingSkipSchema } from '@ig-tracker/core';
import { validateRequest } from '@/lib/auth/session';
import { checkRateLimit } from '@/lib/auth/rate-limit';
import { finishOnboarding, skipOnboarding } from '@/lib/onboarding/store';

// Studio setup (/app/welcome): save the answers, or record a skip. Any
// signed-in member, no plan needed. Never anything from the export.
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if (!checkRateLimit(`onboarding:${user.id}`).allowed) return NextResponse.json({ error: 'busy' }, { status: 429 });
  const body: unknown = await req.json().catch(() => null);
  const skip = onboardingSkipSchema.safeParse(body);
  if (skip.success) {
    await skipOnboarding(user, skip.data.locale);
    return NextResponse.json({ ok: true });
  }
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  await finishOnboarding(user, parsed.data);
  return NextResponse.json({ ok: true });
}
