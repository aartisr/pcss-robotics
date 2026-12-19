import { FeatureRenderer } from '../core/featureRegistry';
import type { EditorPlugin, EditorRuntime, PageProps } from '../core/types';

export function createFeaturesPlugin(runtime: EditorRuntime): EditorPlugin {
  return { id: 'features', category: { title: 'Interactive features', components: ['Feature'] }, components: { Feature: { label: 'Site feature', fields: { feature: { type: 'select', options: ['events', 'robots', 'research', 'simulator', 'team', 'outreach', 'arcade', 'sponsors'].map(value => ({ label: value[0].toUpperCase() + value.slice(1), value })) } }, defaultProps: { feature: 'events' }, render: (props: PageProps['Feature']) => <FeatureRenderer feature={props.feature} runtime={runtime} /> } } };
}
