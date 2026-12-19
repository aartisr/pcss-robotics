import React, { useState, useEffect, useRef } from 'react';
import { NavSection } from '../types';
import { SchoolSeal } from './SchoolSeal';
import { AccountMenu } from './AccountMenu';
import { editorHref, PAGE_LABELS } from '../editor/pageRegistry';
import {
  HeartHandshake,
  Users,
  Menu,
  X,
  Activity,
  GraduationCap,
  Search,
  ChevronDown,
  CheckCircle2,
  Gamepad2,
  BookOpen,
  Compass,
  ArrowLeft,
  Pencil
} from 'lucide-react';

const SCHOOL_CLUBS_URL = 'https://saugus.pioneercss.org/apps/departments/clubs.jsp';

interface NavigationProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenStudentModal: () => void;
  onOpenCommandPalette: () => void;
  isAuthenticated: boolean;
  user: { name?: string; email?: string } | null;
  canEdit: boolean;
  onSignIn: () => void;
  onSwitchAccount: () => void;
  onSignOut: () => Promise<boolean>;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  onNavigate,
  onOpenStudentModal,
  onOpenCommandPalette,
  isAuthenticated,
  user,
  canEdit,
  onSignIn,
  onSwitchAccount,
  onSignOut,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const moreMenuRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Click-outside listener for popovers
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setMoreMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          menuButtonRef.current?.focus();
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      drawerRef.current?.querySelector<HTMLElement>('a, button')?.focus();
      return () => { document.body.style.overflow = previousOverflow; };
    }
  }, [mobileMenuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1280px)');
    const closeOnDesktop = () => { if (desktop.matches) setMobileMenuOpen(false); };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  // Primary navigation links across desktop (spacious & guaranteed zero overlap)
  const primaryNavItems: { id: NavSection; label: string; shortLabel: string; badge?: string; highlight?: boolean }[] = [
    { id: 'home', label: 'Home', shortLabel: 'Home' },
    ...(isAuthenticated ? [{ id: 'team' as const, label: 'Team', shortLabel: 'Team' }] : []),
    { id: 'outreach', label: 'Jams & Events', shortLabel: 'Events', highlight: true }
  ];

  // Secondary sections accessible via More dropdown
  const secondaryNavItems: {
    id: NavSection;
    label: string;
    desc: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'research',
      label: 'Robotics Learning Lab',
      desc: 'Explore mecanum drive with an interactive calculator',
      icon: <BookOpen className="w-4 h-4 text-amber-400" />,
    },
    {
      id: 'robots',
      label: 'Robot Engineering',
      desc: 'Explore drive systems, mechanisms, and sensors',
      icon: <Compass className="w-4 h-4 text-sky-400" />,
    },
    {
      id: 'simulator',
      label: 'Autonomous Simulator',
      desc: 'Try an interactive path planning simulation',
      icon: <Activity className="w-4 h-4 text-emerald-400" />
    },
    {
      id: 'sponsors',
      label: 'Sponsorship',
      desc: 'Sponsor student builds, events, and learning',
      icon: <HeartHandshake className="w-4 h-4 text-amber-400" />
    },
    {
      id: 'arcade',
      label: 'Autonomous Flight & Drive Arena',
      desc: 'Interactive robotics simulator & teleoperation mini-game',
      icon: <Gamepad2 className="w-4 h-4 text-purple-400" />
    }
  ];

  const isSecondaryActive = [
    'research',
    'robots',
    'simulator',
    'sponsors',
    'arcade'
  ].includes(activeSection);

  return (
    <>
      {/* Accessible Skip Link */}
      <a href="#main-content" className="skip-to-content-link">
        Skip to main content
      </a>

      <header
        role="banner"
        className={`w-full sticky top-0 z-[60] transition-all duration-300 ${
          isScrolled
            ? 'bg-[#071326]/95 backdrop-blur-xl border-b border-[#1d3e70] shadow-2xl shadow-black/60'
            : 'bg-[#071326]/85 backdrop-blur-md border-b border-[#1d3e70]/80'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">

          {/* Column 1: Left Brand Mark */}
          <div className="min-w-0 shrink flex items-center xl:max-w-[17rem]">
            <button
              onClick={() => onNavigate('home')}
              className="flex min-w-0 items-center gap-2 sm:gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl"
              aria-label="PCSS II Robotics Home"
            >
              <SchoolSeal />

              <div className="flex min-w-0 flex-col">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-sky-300 transition">
                    PCSS II Robotics
                  </span>
                  <span className="hidden 2xl:inline px-1.5 py-0.5 rounded text-[10px] font-bold font-mono tracking-wider bg-sky-950/90 text-sky-300 border border-sky-500/40 shrink-0">
                    #23548
                  </span>
                </div>
                <span className="hidden sm:block truncate text-[10px] leading-tight text-slate-300">Pioneer Charter School of Science II</span>
              </div>
            </button>
          </div>

          {/* The full navigation appears only when the brand and actions fit beside it. */}
          <nav className="hidden xl:flex items-center justify-center gap-1 min-w-0 flex-1 px-2" aria-label="Main Navigation">
            {primaryNavItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { onNavigate(item.id); setMoreMenuOpen(false); }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative px-2.5 xl:px-3 py-1.5 rounded-lg text-xs xl:text-[13px] font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                    isActive
                      ? 'text-sky-300 bg-sky-950/70 border border-sky-500/40 shadow-sm'
                      : 'text-slate-200 hover:text-white hover:bg-white/[0.06]'
                  }`}
                >
                  {item.highlight && (
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse mr-1 align-middle" />
                  )}
                  <span className="hidden xl:inline">{item.label}</span>
                  <span className="xl:hidden">{item.shortLabel}</span>
                  {item.badge && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-600/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* More Menu Dropdown */}
            <div className="relative" ref={moreMenuRef}>
              <button
                onClick={() => setMoreMenuOpen(prev => !prev)}
                className={`flex min-h-11 items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs xl:text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isSecondaryActive
                    ? 'text-sky-300 font-semibold bg-sky-950/70 border border-sky-500/40'
                    : 'text-slate-200 hover:text-white hover:bg-white/[0.06]'
                }`}
                aria-expanded={moreMenuOpen}
                aria-controls="more-navigation-links"
              >
                <span>More</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180 text-sky-300' : ''}`} aria-hidden="true" />
              </button>

              {moreMenuOpen && (
                <div
                  id="more-navigation-links"
                  aria-label="Additional Navigation Links"
                  className="absolute left-1/2 -translate-x-1/2 mt-2 w-80 rounded-2xl bg-[#0b1e3b] border border-[#1d3e70] shadow-2xl shadow-black/90 backdrop-blur-2xl p-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="space-y-1">
                    {secondaryNavItems.map((sec) => (
                      <button
                        key={sec.id}
                        onClick={() => {
                          onNavigate(sec.id);
                          setMoreMenuOpen(false);
                        }}
                        className={`w-full flex items-start gap-3 p-2.5 rounded-xl text-left transition ${
                          activeSection === sec.id
                            ? 'bg-sky-950/90 text-sky-300 border border-sky-500/40'
                            : 'hover:bg-white/[0.06] text-slate-200 hover:text-white'
                        }`}
                      >
                        <div className="p-1.5 rounded-lg bg-[#071326] border border-white/10 shrink-0 mt-0.5">
                          {sec.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-xs text-white">{sec.label}</span>
                            {sec.badge && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-amber-950/90 text-amber-300 border border-amber-600/40 shrink-0">
                                {sec.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-300 leading-snug">{sec.desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="mt-2 pt-2 border-t border-white/[0.08] px-1 pb-1">
                    <a href={SCHOOL_CLUBS_URL} className="flex min-h-11 items-center gap-2 rounded-lg p-2 text-xs font-semibold text-sky-200 transition hover:bg-white/[0.06]"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Back to School Clubs</a>
                    {!isAuthenticated && <button type="button" onClick={() => { onSignIn(); setMoreMenuOpen(false); }} className="w-full min-h-[44px] rounded-lg p-2 text-left text-xs font-semibold text-sky-200 transition hover:bg-white/[0.06]">Sign in for Team</button>}
                    <button
                      onClick={() => {
                        onOpenStudentModal();
                        setMoreMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-between p-2 rounded-lg text-[11px] text-slate-200 hover:text-white hover:bg-white/[0.06] transition min-h-[44px]"
                    >
                      <span className="flex items-center gap-2">
                        <GraduationCap className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
                        <span>Join PCSS Robotics</span>
                      </span>
                      <span className="text-[10px] font-mono text-sky-300">Grades 6–12</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Column 3: Right Section (Utilities & Primary Action) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

            {!isAuthenticated && <button type="button" onClick={onSignIn} aria-label="Sign in for Team" className="hidden md:inline-flex min-h-11 items-center gap-1 rounded-xl border border-sky-400/40 px-3 text-xs font-bold text-sky-200 hover:bg-sky-950/60 whitespace-nowrap"><span>Sign in</span><span className="hidden 2xl:inline">for Team</span></button>}

            {/* Quick Jump (⌘K) Search Trigger */}
            <button
              onClick={onOpenCommandPalette}
              className="hidden sm:flex items-center gap-1.5 sm:gap-2 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-[#0b1e3b] hover:bg-[#102a52] text-slate-200 hover:text-white border border-[#1d3e70] text-xs font-mono transition shrink-0 min-h-[44px] min-w-[44px] justify-center"
              title="Open command palette (⌘K or /)"
              aria-label="Open Command Search"
            >
              <Search className="w-4 h-4 text-sky-400 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline text-slate-300">Search</span>
              <kbd className="hidden 2xl:inline-flex items-center px-1.5 py-0.5 rounded bg-[#071326] border border-[#1d3e70] text-[10px] text-slate-300 shrink-0">
                ⌘K
              </kbd>
            </button>

            {/* Support action */}
            <button
              onClick={() => onNavigate('sponsors')}
              className="hidden 2xl:inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white shadow-md shadow-sky-950/50 border border-sky-400/30 transition whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <HeartHandshake className="w-4 h-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="hidden sm:inline">Sponsorship</span>
              <span className="sm:hidden">Sponsor</span>
            </button>

            {isAuthenticated && <div className="hidden md:block"><AccountMenu user={user} canEdit={canEdit} onSwitchAccount={onSwitchAccount} onSignOut={onSignOut} /></div>}

            {/* Mobile Drawer Hamburger (Visible up to lg breakpoint) */}
            <button
              ref={menuButtonRef}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-2.5 rounded-xl text-slate-200 hover:text-white hover:bg-[#0b1e3b] border border-[#1d3e70] transition shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {isAuthenticated && <div className="px-3 pb-2 sm:px-6 md:hidden"><AccountMenu user={user} canEdit={canEdit} onSwitchAccount={onSwitchAccount} onSignOut={onSignOut} mobileFullWidth /></div>}

        {isAuthenticated && canEdit && (
          <div className="border-t border-sky-400/20 bg-[#0c2845]" aria-label="Editor tools">
            <div className="mx-auto flex h-11 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-sky-100">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-emerald-400" />
                <span className="shrink-0">Editor access</span>
                <span aria-hidden="true" className="hidden text-sky-400 sm:inline">·</span>
                <span className="hidden truncate text-slate-300 sm:inline">{PAGE_LABELS[activeSection]}</span>
              </div>
              <a href={editorHref(activeSection)} className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg bg-sky-400 px-3 text-xs font-bold text-[#071326] shadow-sm transition-colors hover:bg-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c2845]" aria-label={`Edit ${PAGE_LABELS[activeSection]} page`}>
                <Pencil className="size-3.5" aria-hidden="true" />
                Edit this page
              </a>
            </div>
          </div>
        )}

        {/* Mobile Navigation Drawer with ARIA dialog roles and accessibility */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Menu"
            onKeyDown={event => {
              if (event.key !== 'Tab') return;
              const focusable = drawerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
              if (!focusable?.length) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
              else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
            }}
            className={`xl:hidden absolute inset-x-0 top-full z-[70] ${isAuthenticated ? canEdit ? 'h-[calc(100dvh-10rem)] md:h-[calc(100dvh-6.75rem)]' : 'h-[calc(100dvh-7.25rem)] md:h-[calc(100dvh-4rem)]' : 'h-[calc(100dvh-4rem)]'} space-y-4 overflow-y-auto overscroll-contain border-t border-[#1d3e70] bg-[#071326] px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl no-scrollbar`}
          >
            <a
              href={SCHOOL_CLUBS_URL}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-3 rounded-xl border border-sky-500/30 bg-sky-950/40 text-sm font-semibold text-sky-200 hover:bg-sky-950/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 min-h-[48px]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Back to PCSS II Clubs &amp; Activities</span>
            </a>
            {/* Quick Search in Mobile */}
            <button
              onClick={() => {
                onOpenCommandPalette();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl bg-[#0b1e3b] border border-[#1d3e70] text-xs text-slate-300 min-h-[48px]"
              aria-label="Search site content"
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>Search pages and site actions</span>
              </span>
            </button>
            {!isAuthenticated && <button type="button" onClick={() => { onSignIn(); setMobileMenuOpen(false); }} className="w-full flex items-center justify-center rounded-xl border border-sky-400/40 px-3.5 py-3 text-sm font-bold text-sky-200 hover:bg-sky-950/60 min-h-[48px]">Sign in to view Team</button>}

            {/* Navigation Links Grouped Cleanly with 48px Touch Targets */}
            <div className="space-y-1.5" role="navigation" aria-label="Mobile Primary Navigation">
              <div className="text-[10px] font-mono uppercase tracking-wider text-sky-400 px-3 py-1 font-bold">
                Pages
              </div>

              {primaryNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={activeSection === item.id ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition min-h-[48px] ${
                    activeSection === item.id
                      ? 'bg-sky-950 text-sky-200 border border-sky-500/50'
                      : 'text-slate-200 hover:bg-[#0b1e3b]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {item.highlight && <span className="w-2 h-2 rounded-full bg-amber-400" />}
                    <span>{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-600/40">
                        {item.badge}
                      </span>
                    )}
                    {activeSection === item.id && <CheckCircle2 className="w-4 h-4 text-sky-400" aria-hidden="true" />}
                  </div>
                </button>
              ))}

              <div className="text-[10px] font-mono uppercase tracking-wider text-sky-400 px-3 py-1 font-bold pt-2">
                Explore more
              </div>

              {secondaryNavItems.map((sec) => (
                <button
                  key={sec.id}
                  onClick={() => {
                    onNavigate(sec.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={activeSection === sec.id ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition min-h-[48px] ${
                    activeSection === sec.id
                      ? 'bg-sky-950 text-sky-200 border border-sky-500/50'
                      : 'text-slate-200 hover:bg-[#0b1e3b]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {sec.icon}
                    <span>{sec.label}</span>
                  </div>
                  {activeSection === sec.id && <CheckCircle2 className="w-4 h-4 text-sky-400" aria-hidden="true" />}
                </button>
              ))}
            </div>

            {/* Mobile CTAs */}
            <div className="pt-2 border-t border-[#1d3e70] flex flex-col gap-2.5">
              <button
                onClick={() => {
                  onOpenStudentModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0b1e3b] text-sky-200 border border-sky-500/40 text-xs font-bold hover:bg-[#102a52] transition min-h-[48px]"
              >
                <GraduationCap className="w-4 h-4 text-sky-400" aria-hidden="true" />
                <span>Join PCSS II Robotics (Grades 6–12)</span>
              </button>

              <button
                onClick={() => {
                  onNavigate('sponsors');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 text-white text-xs font-bold shadow-lg shadow-sky-950/50 transition min-h-[48px]"
              >
                <HeartHandshake className="w-4 h-4 text-amber-300" aria-hidden="true" />
                <span>Sponsorship</span>
              </button>

            </div>
          </div>
        )}
      </header>
    </>
  );
};
