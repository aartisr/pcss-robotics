import type { NavSection } from '../types';

export const PAGE_IDS: NavSection[] = ['home', 'robots', 'research', 'simulator', 'team', 'outreach', 'arcade', 'sponsors'];

export const PAGE_LABELS: Record<NavSection, string> = {
  home: 'Home', robots: 'Robots', research: 'Research', simulator: 'Simulator',
  team: 'Team', outreach: 'Outreach', arcade: 'Arcade', sponsors: 'Sponsors',
};

export function pageHref(id: NavSection) {
  return id === 'home' ? '/' : `/${id}/`;
}
