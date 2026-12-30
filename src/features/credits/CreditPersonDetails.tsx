import type { ReactNode } from 'react';
import type { Credit } from './credits';
import { safeHref } from '../../editor/core/links';

function CreditLink({ href, children }: { href: string; children: ReactNode }) {
  const safeUrl = safeHref(href);
  if (safeUrl === '#') return <>{children}</>;

  const external = /^https?:/.test(safeUrl);
  return (
    <a href={safeUrl} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-sky-400">
      {children}{external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

export function CreditPersonDetails({ person }: { person: Credit }) {
  return (
    <li className="py-4 last:pb-0">
      <p className="font-semibold text-white">
        {person.url
          ? <CreditLink href={person.url}>{person.name}</CreditLink>
          : person.name}
      </p>
      <p className="mt-1 text-xs font-medium text-sky-300">{person.role}</p>
      {person.contribution && <p className="mt-2 text-sm leading-6 text-slate-300">{person.contribution}</p>}
      {person.school && <p className="mt-2 text-xs text-slate-400">School: <CreditLink href={person.school.url}>{person.school.name}</CreditLink></p>}
    </li>
  );
}
