import type { NavSection } from '../types';
import { SECTION_METADATA } from '../seo/siteMetadata';
import { SITE_NAVIGATION, SITE_NAVIGATION_ITEMS } from '../navigation/siteNavigation';

export const PAGE_IDS: NavSection[] = SITE_NAVIGATION_ITEMS.filter(item => item.editable).map(item => item.section);

export const PAGE_LABELS: Record<NavSection, string> = {
  home: SITE_NAVIGATION.home.label,
  robots: SITE_NAVIGATION.robots.label,
  research: SITE_NAVIGATION.research.label,
  simulator: SITE_NAVIGATION.simulator.label,
  team: SITE_NAVIGATION.team.label,
  outreach: SITE_NAVIGATION.outreach.label,
  arcade: SITE_NAVIGATION.arcade.label,
  sponsors: SITE_NAVIGATION.sponsors.label,
  credits: SITE_NAVIGATION.credits.label,
};

export function pageHref(id: NavSection) {
  return SECTION_METADATA[id].path;
}

export function editorHref(id: NavSection) {
  return `/admin/?page=${id}`;
}

export function editorPageFromSearch(search: string): NavSection {
  const requested = new URLSearchParams(search).get('page');
  return PAGE_IDS.find(id => id === requested) ?? 'home';
}
