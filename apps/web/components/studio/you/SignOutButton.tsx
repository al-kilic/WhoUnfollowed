'use client';

import { LogOut } from 'lucide-react';
import { clearSyncKey } from '@/lib/syncKey';

// Posts to /logout like the site header menu, and drops the cached sync key first.
// iconOnly: the small icon in the Studio sidebar footer (label as tooltip).
export function SignOutButton({ label, iconOnly = false }: { label: string; iconOnly?: boolean }) {
  return (
    <form action="/logout" method="POST" onSubmit={() => clearSyncKey()} style={iconOnly ? { display: 'contents' } : undefined}>
      {iconOnly
        ? <button type="submit" className="s-iconbtn" aria-label={label} title={label}><LogOut size={15} /></button>
        : <button type="submit" className="s-btn ghost"><LogOut size={14} />{label}</button>}
    </form>
  );
}
