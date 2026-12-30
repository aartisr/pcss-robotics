import { ArrowRight } from 'lucide-react';
import type { NavSection } from '../../types';
import { creditGroups } from './credits';
import { CreditGroupCard } from './CreditGroupCard';

export function CreditsSection({ onNavigate }: { onNavigate: (section: NavSection) => void }) {
  return (
    <div className="flex-1">
      <section className="relative overflow-hidden border-b border-[#1d3e70] bg-gradient-to-br from-sky-950 via-[#071326] to-indigo-950">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[32rem] w-[32rem] rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-[25rem] w-[25rem] rounded-full border border-sky-300/15" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">People behind PCSS II Robotics</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">Built through curiosity and collaboration.</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">This growing record recognizes the students, mentors, and community members whose ideas and effort help PCSS II Robotics learn, build, and share.</p>
          <a href="#contribution-areas" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300">
            Meet the contributors <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section id="contribution-areas" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8" aria-labelledby="credits-heading">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">A growing record</p>
          <h2 id="credits-heading" className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">Contributions, with gratitude</h2>
          <p className="mt-4 text-base leading-7 text-slate-300">We recognize work thoughtfully, and list people by name as contributions are confirmed and they agree to be included.</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {creditGroups.map((group, index) => <CreditGroupCard key={group.title} group={group} index={index} wide={creditGroups.length % 2 === 1 && index === creditGroups.length - 1} />)}
        </div>

        <p className="mt-6 text-sm leading-6 text-slate-400">More names will be added as contributions are confirmed and people agree to be listed.</p>
        <button type="button" onClick={() => onNavigate('home')} className="mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-sky-300 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-sky-300">
          Back to the home page <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
