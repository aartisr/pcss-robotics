import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { safeHref } from './links';

export function EditorSection({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</section>;
}

export function EditorLink({ href, children, className = '', arrow = false }: { href: string; children: ReactNode; className?: string; arrow?: boolean }) {
  return <a href={safeHref(href)} className={className}>{children}{arrow && <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />}</a>;
}

export function EditorImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  return <img src={safeHref(src)} alt={alt} className={className} />;
}

export function PluginLoading({ label = 'Loading…' }: { label?: string }) {
  return <EditorSection className="py-12 text-slate-300">{label}</EditorSection>;
}
