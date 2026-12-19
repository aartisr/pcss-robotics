import React from 'react';
import { Render } from '@puckeditor/core';
import type { NavSection } from '../types';
import { contentPlugin } from './plugins/content';
import { engineeringPlugin } from './plugins/engineering';
import { layoutPlugin } from './plugins/layout';
import { peoplePlugin } from './plugins/people';
import { createFeaturesPlugin } from './plugins/features';
import type { EditorPlugin, EditorRuntime, PageConfig } from './core/types';

export const createCorePlugins = (runtime: EditorRuntime): EditorPlugin[] => [contentPlugin, layoutPlugin, createFeaturesPlugin(runtime), peoplePlugin, engineeringPlugin];

export function createPageConfig(onNavigate: (section: NavSection) => void, getSponsor?: EditorRuntime['getSponsor'], extensions: EditorPlugin[] = []): PageConfig {
  const registered = [...createCorePlugins({ onNavigate, getSponsor }), ...extensions];
  const ids = new Set<string>();
  for (const plugin of registered) {
    if (ids.has(plugin.id)) throw new Error(`Duplicate editor plugin id: ${plugin.id}`);
    ids.add(plugin.id);
  }
  const components = Object.assign({}, ...registered.map(plugin => plugin.components)) as PageConfig['components'];
  const categories = Object.fromEntries(registered.map(plugin => [plugin.id, plugin.category])) as PageConfig['categories'];
  return { root: { fields: { title: { type: 'text', label: 'Browser title' }, description: { type: 'textarea', label: 'Search description' } }, defaultProps: { title: 'PCSS II Robotics', description: 'Student robotics at PCSS II.' }, render: ({ children }) => <div className="puck-page min-w-0 max-w-full">{children}</div> }, categories, components } as PageConfig;
}

export const PageRenderer = React.memo(function PageRenderer({ data, onNavigate, sponsor }: { data: Parameters<typeof Render>[0]['data']; onNavigate: (section: NavSection) => void; sponsor?: { openW9: boolean; resetW9: () => void } }) {
  const sponsorRef = React.useRef(sponsor);
  sponsorRef.current = sponsor;
  const getSponsor = React.useCallback(() => sponsorRef.current, []);
  const config = React.useMemo(() => createPageConfig(onNavigate, getSponsor), [onNavigate, getSponsor]);
  return <Render config={config} data={data} />;
});
