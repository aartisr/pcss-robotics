import type { Config, Data, Slot } from '@puckeditor/core';
import type { NavSection, TeamMember } from '../../types';

export type Card = { title: string; description: string; href: string; label: string };

export type PageProps = {
  Hero: { eyebrow: string; title: string; accent: string; description: string; image: string; imageAlt: string; primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string };
  SectionIntro: { eyebrow: string; title: string; description: string; level: 'h1' | 'h2' };
  Paragraph: { text: string };
  InsetNote: { text: string };
  EngineeringTopic: { icon: 'drive' | 'mechanisms' | 'sensing' | 'idea'; eyebrow: string; title: string; question: string; summary: string; steps: { text: string }[] };
  CardGrid: { cards: Card[] };
  Callout: { eyebrow: string; title: string; text: string; buttonLabel: string; buttonHref: string; tone: 'blue' | 'gold' };
  Image: { src: string; alt: string; caption: string };
  Columns: { left: Slot; right: Slot };
  Feature: { feature: 'events' | 'robots' | 'research' | 'simulator' | 'team' | 'outreach' | 'arcade' | 'sponsors' };
  TeamRoster: { members: TeamMember[] };
};

export type PageRootProps = { title: string; description: string };
export type PageConfig = Config<PageProps, PageRootProps>;
// Plugin authors define Puck fields/renderers independently. The composition
// root narrows the assembled map to the concrete page config in one place.
export type ComponentMap = Record<string, any>;

export type EditorRuntime = {
  onNavigate: (section: NavSection) => void;
  getSponsor?: () => { openW9: boolean; resetW9: () => void } | undefined;
};

export type EditorPlugin = {
  id: string;
  category: { title: string; components: string[] };
  components: ComponentMap;
};

// Keep persisted page data aligned with Puck's public shape. The component map
// is typed separately because Puck's Data generic changed between releases.
export type PageData = Data;
