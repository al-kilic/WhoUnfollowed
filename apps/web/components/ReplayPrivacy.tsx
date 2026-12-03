'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { REPLAY_MASK, isPrivatePath } from '@/lib/replayPrivacy';

// Masks all text in session replays on pages that show a member's data. The
// class sits on <body> so sheets and menus rendered in portals are covered
// too. A layout effect runs before the recorder's mutation observer sees the
// new page, so the first frame after a client navigation is masked as well.
export function ReplayPrivacy() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    document.body.classList.toggle(REPLAY_MASK, isPrivatePath(pathname ?? ''));
  }, [pathname]);
  return null;
}
