[[Home]] · [[Local Development]] · [[Page Editor]] · [[Authentication]] · [[Deployment]] · [[Search and Indexing]] · [[Arcade]]

# Application architecture

This is a React, TypeScript, Vite, Tailwind CSS, and Puck application. The main extension principle is to keep route metadata, shared navigation, editable page data, feature UI, and authorization in their respective boundaries.

## Where things live

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | App shell, route selection, and app-level composition. |
| `src/types.ts` | Shared page-section type. |
| `src/seo/siteMetadata.ts` | Canonical URL paths, SEO metadata, and discovery page data. |
| `src/navigation/siteNavigation.ts` | Labels, icons, and placement for shared navigation surfaces; editable-page flag. |
| `src/components/PageContent.tsx` | Custom page renderers outside the main app shell. |
| `src/features/` | Feature modules and their domain data. |
| `src/editor/` | Puck composition, page registry, plugin configuration, and data loading. |
| `templates/` | Editable page JSON plus custom-page discovery metadata. |
| `server/editorApi.ts` | Server-side page allowlist, data reads/saves, validation, and editor authorization. |
| `api/` and `server/` | Vercel API handlers and shared server logic. |

## Add a page

1. Add the page key to `src/types.ts`.
2. Define its canonical path, title, description, and discovery data in `src/seo/siteMetadata.ts`.
3. Add label, icon, and destination placement in `src/navigation/siteNavigation.ts`.
4. For a custom page, create a feature module, export its view, and register it in `src/components/PageContent.tsx`.
5. For a Puck page, add its JSON template, set `editable: true` in the navigation item, and add its ID to `server/editorApi.ts`.
6. Validate all routes, links, access expectations, and generated output.

The navigation registry drives visible navigation surfaces and the editor's page list, but the server API has a separate ID allowlist. Do not rely on a UI flag to grant server access. The Credits page is a static custom-page example, not a Puck-editable route.

## Extend Puck

`createPageConfig` assembles core plugins with optional extensions. Each `EditorPlugin` has a unique ID, category, and component map. Keep component names and saved field names stable because existing `templates/*.json` files are persisted data.

See the repository's detailed [editor architecture guide](https://github.com/aartisr/pcss-robotics/blob/main/docs/EDITOR_ARCHITECTURE.md) for the plugin contract and example.

## Change checklist

- Reuse shared components and primitives instead of copying implementations.
- Keep authorization in server/API boundaries, not only in presentation code.
- If persisted editor data changes shape, provide a migration or preserve old fields.
- Add focused tests for new behavior and run `npm run lint`, `npm test`, and `npm run build`.

**Back links:** [[Home]] · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository README](https://github.com/aartisr/pcss-robotics/blob/main/README.md) · [Primary website](https://www.pcssiirobotics.org/)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
