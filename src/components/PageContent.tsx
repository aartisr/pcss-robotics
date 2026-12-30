import type { ComponentType } from 'react';
import type { Data } from '@puckeditor/core';
import type { NavSection } from '../types';
import { PageRenderer } from '../editor/config';
import { CreditsSection } from '../features/credits';

type CustomPageProps = {
  onNavigate: (section: NavSection) => void;
};

const customPages: Partial<Record<NavSection, ComponentType<CustomPageProps>>> = {
  credits: CreditsSection,
};

interface PageContentProps {
  section: NavSection;
  data: Data;
  onNavigate: (section: NavSection) => void;
  sponsor: { openW9: boolean; resetW9: () => void };
  authLoading: boolean;
  authenticated: boolean;
  onSignIn: () => void;
}

export function PageContent({ section, data, onNavigate, sponsor, authLoading, authenticated, onSignIn }: PageContentProps) {
  if (section === 'team') {
    if (authLoading) {
      return <div className="mx-auto max-w-7xl px-4 py-20 text-slate-300" role="status">Checking sign-in…</div>;
    }
    if (!authenticated) return <TeamSignIn onSignIn={onSignIn} />;
  }

  const CustomPage = customPages[section];
  if (CustomPage) return <CustomPage onNavigate={onNavigate} />;
  return <PageRenderer data={data} onNavigate={onNavigate} sponsor={sponsor} />;
}

function TeamSignIn({ onSignIn }: { onSignIn: () => void }) {
  return <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-start justify-center px-4 py-16 sm:px-6 lg:px-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">Members area</p><h1 className="mt-3 text-4xl font-black text-white">Sign in to view the team.</h1><p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300">Team profiles and planning information are available after you sign in with an approved account.</p><button type="button" onClick={onSignIn} className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-500">Sign in to continue</button></section>;
}
