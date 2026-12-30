# Puck editor architecture

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

The editor is organized around plugins rather than one component registry.

```text
createPageConfig
├── core primitives        safe links, images, layout surfaces, loading states
├── content plugin         Hero, SectionIntro, Paragraph, InsetNote, Image
├── layout plugin          CardGrid, Callout, Columns
├── features plugin        lazy-loaded application feature registry
├── people plugin           published TeamRoster editing
└── engineering plugin     EngineeringTopic editing
```

## Adding a plugin

Implement an `EditorPlugin` with a unique, stable `id`, one Puck category, and a
component map. Components can use the shared primitives in
`src/editor/core/primitives.tsx`. Register it through the `extensions`
argument of `createPageConfig`:

```tsx
const plugin: EditorPlugin = {
  id: 'announcements',
  category: { title: 'Announcements', components: ['Announcement'] },
  components: {
    Announcement: {
      fields: { title: { type: 'text' }, body: { type: 'textarea' } },
      defaultProps: { title: 'New announcement', body: '' },
      render: ({ title, body }) => <article><h2>{title}</h2><p>{body}</p></article>,
    },
  },
};

createPageConfig(onNavigate, getSponsor, [plugin]);
```

Persisted page JSON remains the contract between the editor, API, templates,
and published pages. New plugins should use unique component names and should
avoid changing existing field names without a migration.
