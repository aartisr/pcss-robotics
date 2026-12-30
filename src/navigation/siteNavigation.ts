import {
  Activity,
  BookOpen,
  Compass,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  Home,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { NavSection } from '../types';

export type FooterGroup = 'explore' | 'community';

export interface SiteNavigationItem {
  section: NavSection;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  topNavigation: 'primary' | 'more';
  editable?: boolean;
  highlight?: boolean;
  mobile?: boolean;
  requiresAuth?: boolean;
  footerGroup?: FooterGroup;
  footerLabel?: string;
  guideTitle?: string;
  paletteTitle: string;
  keywords: readonly string[];
}

export const SITE_NAVIGATION: Record<NavSection, SiteNavigationItem> = {
  home: {
    section: 'home',
    label: 'Home',
    shortLabel: 'Home',
    description: 'Meet the team and explore what we build',
    icon: Home,
    topNavigation: 'primary',
    editable: true,
    mobile: true,
    footerGroup: 'explore',
    paletteTitle: 'Home overview',
    keywords: ['home', 'overview', 'mission', 'about'],
  },
  robots: {
    section: 'robots',
    label: 'Robot Engineering',
    shortLabel: 'Robots',
    description: 'Explore drive systems, mechanisms, and sensors',
    icon: Compass,
    topNavigation: 'more',
    editable: true,
    footerGroup: 'explore',
    footerLabel: 'Robot engineering',
    guideTitle: 'Explore robots',
    paletteTitle: 'Robot engineering',
    keywords: ['robots', 'cad', 'onshape', 'hardware', 'subsystems', 'slides'],
  },
  research: {
    section: 'research',
    label: 'Robotics Learning Lab',
    shortLabel: 'Learning Lab',
    description: 'Explore mecanum drive motion',
    icon: BookOpen,
    topNavigation: 'more',
    editable: true,
    footerGroup: 'explore',
    footerLabel: 'Learning lab',
    guideTitle: 'Try the learning lab',
    paletteTitle: 'Robotics learning lab',
    keywords: ['research', 'learning', 'kinematics', 'mecanum', 'calculator', 'wheel speed'],
  },
  arcade: {
    section: 'arcade',
    label: 'Robotics Arcade',
    shortLabel: 'Arcade',
    description: 'Try a playful robot driving simulation',
    icon: Gamepad2,
    topNavigation: 'more',
    editable: true,
    footerGroup: 'explore',
    footerLabel: 'Arcade',
    guideTitle: 'Play the arcade',
    paletteTitle: 'Robotics arcade',
    keywords: ['arcade', 'game', 'play', 'drive', 'teleop', 'sample'],
  },
  team: {
    section: 'team',
    label: 'Team',
    shortLabel: 'Team',
    description: 'Explore club activities and how to get involved',
    icon: Users,
    topNavigation: 'primary',
    editable: true,
    mobile: true,
    requiresAuth: true,
    footerGroup: 'community',
    footerLabel: 'Our team',
    guideTitle: 'Meet the team',
    paletteTitle: 'Team and ways to participate',
    keywords: ['team', 'members', 'roster', 'students', 'mentors', 'leads'],
  },
  outreach: {
    section: 'outreach',
    label: 'Jams & Events',
    shortLabel: 'Events',
    description: 'Event information and event history',
    icon: Sparkles,
    topNavigation: 'primary',
    editable: true,
    highlight: true,
    mobile: true,
    footerGroup: 'community',
    footerLabel: 'Jams & events',
    guideTitle: 'Jams & events',
    paletteTitle: 'Hack Club Haven, jams & event history',
    keywords: ['outreach', 'haven', 'hack club', 'game jam', 'circuit', 'events', 'history'],
  },
  simulator: {
    section: 'simulator',
    label: 'Autonomous Simulator',
    shortLabel: 'Simulator',
    description: 'Explore path planning and control',
    icon: Activity,
    topNavigation: 'more',
    editable: true,
    footerGroup: 'community',
    footerLabel: 'Simulator',
    guideTitle: 'Try the simulator',
    paletteTitle: 'Autonomous simulator',
    keywords: ['simulator', 'autonomous', 'telemetry', 'field', 'roadrunner', 'otos'],
  },
  sponsors: {
    section: 'sponsors',
    label: 'Sponsorship',
    shortLabel: 'Sponsors',
    description: 'Explore ways to help and contact the school',
    icon: HeartHandshake,
    topNavigation: 'more',
    editable: true,
    footerGroup: 'community',
    footerLabel: 'Sponsorship',
    guideTitle: 'Support the team',
    paletteTitle: 'Support student robotics',
    keywords: ['sponsor', 'support', 'donate', 'mentor', 'corporate'],
  },
  credits: {
    section: 'credits',
    label: 'Credits & contributors',
    shortLabel: 'Credits',
    description: 'Recognize the people behind PCSS II Robotics',
    icon: GraduationCap,
    topNavigation: 'more',
    footerGroup: 'community',
    guideTitle: 'Credits & contributors',
    paletteTitle: 'Credits and contributors',
    keywords: ['credits', 'contributors', 'acknowledgments', 'project beginnings'],
  },
};

export const SITE_NAVIGATION_ITEMS = Object.values(SITE_NAVIGATION);

export const PRIMARY_NAVIGATION_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.topNavigation === 'primary');
export const MORE_NAVIGATION_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.topNavigation === 'more');
export const MOBILE_NAVIGATION_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.mobile);
export const GUIDE_NAVIGATION_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.guideTitle);
export const PALETTE_NAVIGATION_ITEMS = SITE_NAVIGATION_ITEMS;
export const FOOTER_EXPLORE_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.footerGroup === 'explore');
export const FOOTER_COMMUNITY_ITEMS = SITE_NAVIGATION_ITEMS.filter(item => item.footerGroup === 'community');
