import { NextResponse } from 'next/server';
import { disableRemindersByToken } from '@/lib/reminders/store';
import { disablePlannerByToken } from '@/lib/planner/store';
import { disableBriefByToken } from '@/lib/email/briefUnsubscribe';

// Stops reminder emails, or unfollow-planner emails (the tokens are distinct
// random strings, so one endpoint serves both). Two callers:
//  - the /unsubscribe page's button, which POSTs { token } as JSON
//  - mail apps' own "Unsubscribe" button (RFC 8058 one-click), which POSTs
//    "List-Unsubscribe=One-Click" to the URL in the List-Unsubscribe header,
//    with the token in the query string.
// POST only: link scanners that prefetch GET links can't unsubscribe anyone.
export async function POST(req: Request) {
  const url = new URL(req.url);
  let token = url.searchParams.get('t') ?? '';
  if (!token && req.headers.get('content-type')?.includes('application/json')) {
    const body = (await req.json().catch(() => null)) as { token?: unknown } | null;
    token = typeof body?.token === 'string' ? body.token : '';
  }
  // Brief tokens are signed ("b1.<id>.<sig>"), checked without a lookup.
  const ok = !token ? false
    : token.startsWith('b1.') ? await disableBriefByToken(token)
    : (await disableRemindersByToken(token)) || (await disablePlannerByToken(token));
  return NextResponse.json(ok ? { ok: true } : { error: 'not_found' }, { status: ok ? 200 : 404 });
}
