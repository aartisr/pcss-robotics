import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, LockKeyhole, LogOut, Pencil, RefreshCw } from 'lucide-react';

type AccountUser = { name?: string; email?: string } | null;

interface AccountMenuProps {
  user: AccountUser;
  canEdit: boolean;
  onSwitchAccount: () => void;
  onSignOut: () => Promise<boolean>;
  mobileFullWidth?: boolean;
}

export function accountDisplayName(user: AccountUser) {
  return user?.name?.trim() || user?.email?.split('@')[0] || 'School account';
}

function accountInitials(name: string) {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? `${words[0][0]}${words.at(-1)?.[0] ?? ''}` : words[0].slice(0, 2)).toUpperCase();
}

export function AccountMenu({ user, canEdit, onSwitchAccount, onSignOut, mobileFullWidth = false }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const name = accountDisplayName(user);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  const signOut = async () => {
    setSigningOut(true);
    setSignOutError(false);
    try {
      if (!await onSignOut()) setSignOutError(true);
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  };

  return <div ref={rootRef} className={mobileFullWidth ? 'relative w-full' : 'relative shrink-0'}>
    <button
      ref={triggerRef}
      type="button"
      onClick={() => { setOpen(value => !value); setSignOutError(false); }}
      aria-label={`Account: ${name}${user?.email ? `, ${user.email}` : ''}`}
      aria-expanded={open}
      aria-controls={menuId}
      className={`flex min-h-11 items-center gap-2 rounded-xl border py-1 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${mobileFullWidth ? 'w-full px-3' : 'max-w-[12rem] px-2 xl:max-w-[9rem] 2xl:max-w-[12rem]'} ${open ? 'border-sky-400/70 bg-sky-950 text-white' : 'border-[#31547c] bg-[#102440]/80 text-slate-100 hover:border-sky-400/60 hover:bg-[#173253]'}`}
    >
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full border border-sky-300/50 bg-gradient-to-br from-sky-400 to-blue-700 text-[11px] font-extrabold tracking-wide text-white shadow-inner shadow-sky-200/30">{accountInitials(name)}</span>
      <span className="min-w-0 flex-1">
        <span className={`${mobileFullWidth ? 'block' : 'hidden 2xl:block'} text-[10px] leading-tight text-sky-300`}>Signed in as</span>
        <span className="block truncate text-xs font-semibold leading-tight" title={name}>{name}</span>
      </span>
      {mobileFullWidth && user?.email && <span className="max-w-[42%] truncate text-[11px] text-slate-300" title={user.email}>{user.email}</span>}
      <ChevronDown aria-hidden="true" className={`size-3 shrink-0 text-sky-300 transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>

    {open && <div id={menuId} role="group" aria-label="Account options" className="absolute right-0 top-[calc(100%+0.5rem)] z-[100] w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-[#31547c] bg-[#0b1e3b] shadow-2xl shadow-black/70">
      <div className="border-b border-white/10 bg-sky-950/50 px-4 py-4">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300"><span aria-hidden="true" className="size-2 rounded-full bg-emerald-400" />Signed in as</p>
        <p className="mt-2 break-words text-base font-bold text-white">{name}</p>
        {user?.email && <p className="mt-0.5 break-all text-sm text-slate-300">{user.email}</p>}
        <span className="mt-3 inline-flex rounded-full border border-sky-400/25 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-200">{canEdit ? 'Site editor access' : 'Team access'}</span>
      </div>
      <div className="space-y-1 p-2">
        <a href="/admin/" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">{canEdit ? <Pencil className="size-4 text-sky-300" aria-hidden="true" /> : <LockKeyhole className="size-4 text-slate-400" aria-hidden="true" />}<span className="min-w-0">Edit site{!canEdit && <span className="block text-[11px] font-normal text-slate-400">Editor access required</span>}</span></a>
        <button type="button" onClick={() => { setOpen(false); onSwitchAccount(); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"><RefreshCw className="size-4 text-sky-300" aria-hidden="true" />Use another account</button>
        <button type="button" disabled={signingOut} onClick={() => { void signOut(); }} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-slate-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:opacity-60"><LogOut className="size-4 text-sky-300" aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out of Robotics'}</button>
        <p className="px-3 pb-1 text-xs leading-relaxed text-slate-400">Your school sign-in stays active for other clubs. To end shared sign-in, sign out on Pioneer Clubs.</p>
        {signOutError && <p role="alert" className="px-3 pb-2 text-xs text-amber-200">Sign out did not complete. Please try again.</p>}
      </div>
    </div>}
  </div>;
}
