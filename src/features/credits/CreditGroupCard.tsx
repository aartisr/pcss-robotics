import { Camera, GraduationCap, School, ShieldCheck, UsersRound } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import type { CreditGroup } from './credits';
import { CreditPersonDetails } from './CreditPersonDetails';

const groupIcons = [UsersRound, GraduationCap, ShieldCheck, School, Camera];

export function CreditGroupCard({ group, index, wide }: { group: CreditGroup; index: number; wide: boolean }) {
  const Icon = groupIcons[index % groupIcons.length];

  return (
    <section aria-labelledby={`credit-area-${index}`} className={wide ? 'md:col-span-2' : undefined}>
      <Card variant="glass" padding="md" className="h-full border-[#1d3e70] bg-[#0b1e3b]/80 shadow-lg shadow-black/10">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-950 text-sky-300">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 id={`credit-area-${index}`} className="font-bold text-white">{group.title}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-300">{group.description}</p>
          </div>
        </div>
        {group.people.length > 0 && (
          <ul className="mt-5 divide-y divide-[#1d3e70] border-t border-[#1d3e70]">
            {group.people.map(person => <CreditPersonDetails key={person.name} person={person} />)}
          </ul>
        )}
      </Card>
    </section>
  );
}
