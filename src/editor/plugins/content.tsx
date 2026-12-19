import { EditorImage, EditorLink, EditorSection } from '../core/primitives';
import type { EditorPlugin, PageProps } from '../core/types';

export const contentPlugin: EditorPlugin = {
  id: 'content',
  category: { title: 'Content', components: ['Hero', 'SectionIntro', 'Paragraph', 'InsetNote', 'Image'] },
  components: {
    Hero: {
      label: 'Hero',
      fields: { eyebrow: { type: 'text' }, title: { type: 'text' }, accent: { type: 'text' }, description: { type: 'textarea' }, image: { type: 'text' }, imageAlt: { type: 'text' }, primaryLabel: { type: 'text' }, primaryHref: { type: 'text' }, secondaryLabel: { type: 'text' }, secondaryHref: { type: 'text' } },
      defaultProps: { eyebrow: 'PCSS II Robotics', title: 'Build something.', accent: 'Together.', description: 'Add a short introduction.', image: '/images/robotics-lab-hero.webp', imageAlt: 'Students working on robotics', primaryLabel: 'Meet the team', primaryHref: '/team/', secondaryLabel: 'Explore', secondaryHref: '/robots/' },
      render: (props: PageProps['Hero']) => <EditorSection className="grid gap-8 py-10 lg:grid-cols-2 lg:items-center lg:gap-10 lg:py-20"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-300">{props.eyebrow}</p><h1 className="mt-4 text-[clamp(2.25rem,8vw,4rem)] font-black leading-tight text-white">{props.title} <span className="text-sky-300">{props.accent}</span></h1><p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">{props.description}</p><div className="mt-8 flex flex-wrap gap-3"><EditorLink href={props.primaryHref} arrow className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-bold text-white hover:bg-sky-500">{props.primaryLabel}</EditorLink><EditorLink href={props.secondaryHref} className="inline-flex min-h-12 items-center rounded-xl border border-sky-400/40 px-5 py-3 text-sm font-bold text-sky-100 hover:bg-sky-950">{props.secondaryLabel}</EditorLink></div></div>{props.image && <EditorImage src={props.image} alt={props.imageAlt} className="aspect-[4/3] w-full rounded-[2rem] border border-sky-500/20 object-cover shadow-2xl" />}</EditorSection>,
    },
    SectionIntro: {
      label: 'Section heading', fields: { eyebrow: { type: 'text' }, title: { type: 'text' }, description: { type: 'textarea' }, level: { type: 'select', label: 'Heading level', options: [{ label: 'Page heading', value: 'h1' }, { label: 'Section heading', value: 'h2' }] } }, defaultProps: { eyebrow: 'Explore', title: 'A new section', description: '', level: 'h2' },
      render: (props: PageProps['SectionIntro']) => { const Heading = props.level === 'h1' ? 'h1' : 'h2'; return <EditorSection className="pt-12 pb-4"><p className="text-xs font-bold uppercase tracking-[.2em] text-sky-300">{props.eyebrow}</p><Heading className={`mt-3 font-black text-white ${props.level === 'h1' ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-4xl'}`}>{props.title}</Heading>{props.description && <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">{props.description}</p>}</EditorSection>; },
    },
    Paragraph: { label: 'Text', fields: { text: { type: 'textarea' } }, defaultProps: { text: 'Write here.' }, render: (props: PageProps['Paragraph']) => <EditorSection className="whitespace-pre-line py-4 text-base leading-relaxed text-slate-200">{props.text}</EditorSection> },
    InsetNote: { label: 'Inset note', fields: { text: { type: 'textarea' } }, defaultProps: { text: 'Add a helpful note.' }, render: (props: PageProps['InsetNote']) => <EditorSection className="my-6"><aside><p className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 text-sm leading-relaxed text-slate-300">{props.text}</p></aside></EditorSection> },
    Image: { label: 'Image', fields: { src: { type: 'text' }, alt: { type: 'text' }, caption: { type: 'text' } }, defaultProps: { src: '/images/robotics-lab-hero.webp', alt: 'Robotics workshop', caption: '' }, render: (props: PageProps['Image']) => <figure className="mx-auto max-w-5xl px-4 py-6"><EditorImage src={props.src} alt={props.alt} className="w-full rounded-3xl object-cover" />{props.caption && <figcaption className="mt-3 text-center text-sm text-slate-400">{props.caption}</figcaption>}</figure> },
  },
};
