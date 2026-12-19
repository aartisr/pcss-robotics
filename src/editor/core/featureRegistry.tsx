import React from 'react';
import type { EditorRuntime } from './types';
import { PluginLoading } from './primitives';
import { FeaturedEventTeaser } from '../../features/events/FeaturedEventTeaser';

type FeatureProps = { feature: 'events' | 'robots' | 'research' | 'simulator' | 'team' | 'outreach' | 'arcade' | 'sponsors' };
type FeatureRenderer = (runtime: EditorRuntime) => React.ReactNode;

const lazy = (load: () => Promise<{ default: React.ComponentType<any> }>) => React.lazy(load);
const ResearchSection = lazy(() => import('../../components/ResearchSection').then(m => ({ default: m.ResearchSection })));
const RobotEngineeringSection = lazy(() => import('../../components/RobotEngineeringSection').then(m => ({ default: m.RobotEngineeringSection })));
const AutonomousSimulator = lazy(() => import('../../components/AutonomousSimulator').then(m => ({ default: m.AutonomousSimulator })));
const TeamSection = lazy(() => import('../../components/TeamSection').then(m => ({ default: m.TeamSection })));
const OutreachSection = lazy(() => import('../../components/OutreachSection').then(m => ({ default: m.OutreachSection })));
const ArcadeMiniGame = lazy(() => import('../../components/ArcadeMiniGame').then(m => ({ default: m.ArcadeMiniGame })));
const SponsorCommandCenter = lazy(() => import('../../components/SponsorCommandCenter').then(m => ({ default: m.SponsorCommandCenter })));

const renderers: Record<FeatureProps['feature'], FeatureRenderer> = {
  events: runtime => <FeaturedEventTeaser onNavigate={runtime.onNavigate} />,
  robots: () => <RobotEngineeringSection />,
  research: () => <ResearchSection />,
  simulator: () => <AutonomousSimulator />,
  team: () => <TeamSection />,
  outreach: () => <OutreachSection />,
  arcade: () => <ArcadeMiniGame />,
  sponsors: runtime => {
    const sponsor = runtime.getSponsor?.();
    return <SponsorCommandCenter externalOpenW9Modal={sponsor?.openW9} onResetExternalW9Modal={sponsor?.resetW9} />;
  },
};

export function FeatureRenderer({ feature, runtime }: FeatureProps & { runtime: EditorRuntime }) {
  return <React.Suspense fallback={<PluginLoading />}>{renderers[feature]?.(runtime) ?? <PluginLoading label="Feature unavailable" />}</React.Suspense>;
}
