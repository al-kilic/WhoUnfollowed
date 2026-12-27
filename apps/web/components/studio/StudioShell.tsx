'use client';

import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import Image from 'next/image';
import { X, ArrowLeft, Home, PanelLeftClose, PanelLeftOpen, Sparkles, UserRound } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAuth } from '@/components/AuthProvider';
import { useStudio } from './StudioContext';
import { StudioNav } from './StudioNav';
import { UpgradeProCard } from './UpgradeProCard';
import { UsageNote } from './coach/UsageNote';
import { Avatar } from './you/YouAvatar';
import { SampleGate } from './sample/SampleGate';
import { SignOutButton } from './you/SignOutButton';
import { PhoneCoachSwitch, PhoneTabBar } from './PhoneNav';
import { ProAiNavCard } from './ProAiNavCard';
import { StudioFeedback } from './StudioFeedback';
import { AutoSync } from './sync/AutoSync';

type Nav = { onNavigate?: (() => void) | undefined };
const SIDE_KEY = 'wu:studio-side';

function Brand({ onNavigate }: Nav) {
  const { c } = useStudio();
  return (
    <Link href="/" onClick={onNavigate} className="s-brand" aria-label={c.homeLabel} title={c.homeLabel}>
      <span className="s-brand-mark" aria-hidden="true">
        <Image src="/logo.png" alt="" width={24} height={24} />
        <span className="s-brand-home"><Home size={14} /></span>
      </span>
      <span className="s-nl s-brand-txt" aria-hidden="true"><span className="s-brand-a">{c.name}</span><span className="s-brand-b">{c.homeLabel}</span></span>
    </Link>
  );
}

function Account({ onNavigate }: Nav) {
  const { c, tier } = useStudio();
  const { userEmail, isInsider } = useAuth();
  // A Lifetime member without the coach bought Lifetime before Pro AI existed.
  const plan = tier === 'proAi' ? c.plan.proAi : tier === 'pro' ? (isInsider ? c.plan.earlyLifetime : c.plan.pro) : c.plan.free;
  return (
    <Link href="/app/you" onClick={onNavigate} className="s-acct">
      {tier === 'anon' ? <span className="s-av"><UserRound size={15} /></span> : <span className="s-av ph"><Avatar size={28} /></span>}
      <span className="s-nl" style={{ minWidth: 0 }}><b>{userEmail ?? c.notSignedIn}</b>{tier !== 'anon' && <small>{plan}</small>}</span>
    </Link>
  );
}

// Phone top bar: the account, one tap from You. Signed out: a plain
// "Sign in" button, so nobody has to guess what the person icon does.
function TopAccount() {
  const { c, tier } = useStudio();
  if (tier === 'anon') return <Link href="/login" className="s-btn sec s-topsignin">{c.signIn}</Link>;
  return (
    <Link href="/app/you" className="s-topacct" aria-label={c.nav.you}>
      <Avatar size={30} />
    </Link>
  );
}

function Sidebar({ onNavigate, mini, onToggle, closeRef }: Nav & { mini?: boolean; onToggle?: () => void; closeRef?: Ref<HTMLButtonElement> }) {
  const { c, tier } = useStudio();
  const { needsSetup } = useAuth();
  return (
    <aside className="s-side">
      <div className="s-row" style={{ justifyContent: 'space-between', gap: 4 }}>
        <Brand onNavigate={onNavigate} />
        {onToggle && (
          <button type="button" className="s-sidetog" onClick={onToggle} aria-label={mini ? c.expandNav : c.collapseNav} title={mini ? c.expandNav : c.collapseNav} aria-expanded={!mini}>
            {mini ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        )}
        {closeRef && onNavigate && <button ref={closeRef} type="button" className="s-iconbtn" onClick={onNavigate} aria-label={c.closeMenu}><X size={16} /></button>}
      </div>
      <Account onNavigate={onNavigate} />
      <StudioNav onNavigate={onNavigate} />
      <div className="s-sidefoot">
        <UpgradeProCard compact />
        <ProAiNavCard onNavigate={onNavigate} />
        {tier === 'anon' && <Link href="/signup" onClick={onNavigate} className="s-btn sec wide">{c.saveStudio}</Link>}
        {tier === 'anon' && <Link href="/login" onClick={onNavigate} className="s-btn wide">{c.signIn}</Link>}
        {tier !== 'anon' && needsSetup && <Link href="/app/welcome" onClick={onNavigate} className="s-btn wide"><Sparkles size={15} /><span className="s-nl">{c.finishSetup}</span></Link>}
        {tier !== 'anon' && <StudioFeedback onOpen={onNavigate} />}
        <div className="s-sideft">
          <Link href="/" className="s-row" style={{ gap: 5 }} title={c.backToSite}><ArrowLeft size={13} /><span className="s-nl">{c.backToSite}</span></Link>
          <span className="s-sideacts">
            {tier !== 'anon' && <SignOutButton label={c.signOut} iconOnly />}
            <ThemeToggle />
          </span>
        </div>
      </div>
    </aside>
  );
}

// Studio frame: a sidebar on desktop, a top bar with a drawer on phones.
export function StudioShell({ children }: { children: ReactNode }) {
  const { c } = useStudio();
  const [open, setOpen] = useState(false);
  // Desktop sidebar: open by default; the choice is remembered in this browser.
  const [mini, setMini] = useState(false);
  useEffect(() => { try { setMini(localStorage.getItem(SIDE_KEY) === 'mini'); } catch { /* storage blocked */ } }, []);
  // Every card gets a soft light that follows the pointer, as in the prototype.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.s-glow, .s-wg, .s-main .s-card');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);
  const toggle = () => setMini((m) => { try { localStorage.setItem(SIDE_KEY, m ? 'open' : 'mini'); } catch { /* storage blocked */ } return !m; });
  const close = () => setOpen(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  // Phone menu: focus moves into it, Escape closes it, the page under it is locked.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    // The page behind the menu stays put while it is open.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; };
  }, [open]);
  return (
    <>
      <header className="s-topbar">
        <Brand />
        <TopAccount />
      </header>
      {open && (
        <div className="s-drawer" role="dialog" aria-modal="true" aria-label={c.menu}>
          <button type="button" className="s-scrim" aria-label={c.closeMenu} onClick={close} />
          <Sidebar onNavigate={close} closeRef={closeRef} />
        </div>
      )}
      <div className={`s-app${mini ? ' mini' : ''}`}>
        <Sidebar mini={mini} onToggle={toggle} />
        <main className="s-main"><div className="s-wrap"><SampleGate><PhoneCoachSwitch /><UsageNote /><AutoSync />{children}</SampleGate></div></main>
      </div>
      <PhoneTabBar onMore={() => setOpen(true)} moreOpen={open} />
    </>
  );
}
