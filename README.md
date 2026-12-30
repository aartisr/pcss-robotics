# PCSS II Robotics

The website for the Pioneer Charter School of Science II Robotics team in Saugus, Massachusetts. Explore the team's robotics learning resources, engineering topics, simulator, arcade, outreach, sponsors, and members area.

- **Configured primary website URL:** [pcssiirobotics.org](https://www.pcssiirobotics.org/)
- **Repository:** [aartisr/pcss-robotics](https://github.com/aartisr/pcss-robotics)
- **Stack:** React, TypeScript, Vite, Tailwind CSS, and Puck

## Get started

### Requirements

- Node.js **22.x**, as declared by `package.json` and used by CI. The lockfile's transitive `commander@15.1.0` dependency (via `katex`) declares Node.js `>=22.12.0`; using 22.12+ satisfies that dependency's engine declaration.
- npm

### Install and run

```sh
npm ci
npm run dev
```

Open [http://localhost:3010](http://localhost:3010). The development server runs the site and its local API/WebSocket endpoints together. Set `PORT` to use a different port.

Most public pages work without signing in. Team access and page editing require OIDC authentication. Broker mode uses the central PCSS Clubs broker; the server also supports direct OIDC providers. To test protected flows locally, follow [OIDC authentication setup](docs/OIDC_AUTH.md).

### Verify changes

Run these checks before publishing:

```sh
npm run lint
npm test
npm run build
```

`lint` runs the TypeScript check, `test` runs the project's tests, and `build` creates the Vite output in `dist/`, generates discovery pages, and verifies the generated Vercel output. To preview that static build locally, run:

```sh
npm run preview
```

`npm run preview` serves the built frontend only; it does not start the local API or WebSocket server. Use `npm run dev` when those local endpoints are needed.

After a production deployment, run `npm run search:check` to check the live canonical host, sitemap, robots file, public page HTML, and noindex routes. The command only reads the site; see [Search and indexing](SEARCH_AND_INDEXING.md) for webmaster tools and IndexNow.

## What’s here

| Page | What it’s for |
| --- | --- |
| [Home](https://www.pcssiirobotics.org/) | Introduction to the team and its activities |
| [Learning Lab](https://www.pcssiirobotics.org/research/) | Interactive mecanum-drive learning tool |
| [Robot Engineering](https://www.pcssiirobotics.org/robots/) | Robot design concepts: drive systems, mechanisms, and sensors |
| [Simulator](https://www.pcssiirobotics.org/simulator/) | Path planning, control tuning, and odometry concepts |
| [Sponsors](https://www.pcssiirobotics.org/sponsors/) | Ways to support the team |
| [Outreach](https://www.pcssiirobotics.org/outreach/) | Student events and game-programming resources |
| [Arcade](https://www.pcssiirobotics.org/arcade/) | Interactive robotics game |
| [Team](https://www.pcssiirobotics.org/team/) | Member profiles and planning information; sign-in required |
| [Credits](https://www.pcssiirobotics.org/credits/) | Project beginnings and contributors |

## Edit page content

The visual editor is at [`/admin/`](https://www.pcssiirobotics.org/admin/). Sign in with an approved editor account, choose a Puck-editable page, edit or arrange blocks, and publish.

- In local development, publishing updates the corresponding JSON file in [`templates/`](templates/).
- On Vercel, publishing requires server-side GitHub Contents access so the edited template can be committed. Configure `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO` (optionally `GITHUB_CONTENT_BRANCH`) in the hosting environment.
- Only verified addresses listed in `OIDC_ALLOWED_EMAILS` can edit and publish. Team membership alone does not grant editor access.

See the [page editor guide](docs/PAGE_EDITOR.md) for publishing setup, and [editor architecture](docs/EDITOR_ARCHITECTURE.md) for extending its blocks and plugins.

## Add or update content

- **Events:** Edit [`src/features/events/events.ts`](src/features/events/events.ts). Keep stable event IDs and accurate start/end times with timezone offsets. Completed events stay in the catalog as history.
- **Team roster:** The default roster is in [`src/data/teamRosterData.ts`](src/data/teamRosterData.ts); published page content is managed in the editor and `templates/`.
- **Routes and SEO:** [`src/seo/siteMetadata.ts`](src/seo/siteMetadata.ts) is the source for canonical paths, page metadata, and discovery output.
- **Navigation:** Add page labels, destinations, icons, and surface placement once in [`src/navigation/siteNavigation.ts`](src/navigation/siteNavigation.ts). Desktop/mobile navigation, footer links, the site guide, and command palette derive from that registry.
- **Page templates:** JSON files in [`templates/`](templates/) hold Puck page data. The credits page is a feature module; [`templates/credits.json`](templates/credits.json) supplies its discovery metadata.
- **Feature modules:** Put feature-specific UI and data together under [`src/features/`](src/features/). Credits is an example in [`src/features/credits/`](src/features/credits/).

## Optional configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | Local server port; defaults to `3010` |
| `VITE_ARENA_WS_URL` | WebSocket URL for hosted arcade multiplayer; without it, the arcade uses local play |
| `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` | Optional PostHog analytics configuration; analytics load only after visitor consent |
| `OIDC_*` | Central sign-in, member access, and editor authorization; see [OIDC setup](docs/OIDC_AUTH.md) |
| `GITHUB_CONTENT_TOKEN`, `GITHUB_CONTENT_REPO`, `GITHUB_CONTENT_BRANCH` | Allow the deployed editor to publish template changes to GitHub |

Treat `VITE_` variables as public: their values are included in browser code. Never put credentials or secrets in them. Keep OIDC secrets and GitHub tokens in server-side environment configuration.

Some interactive Team data, such as mentor, competition, and proposal lists, is stored in the current browser's local storage and is not shared with other visitors. The published Team roster is page-template content; approved editors change it through Puck publishing.

## Deploy

This repository contains Vercel configuration for a deployment from the repository root: it runs `npm ci` and `npm run build`, serves `dist/`, and exposes the `api/` handlers as Vercel functions. That configuration does not prove the external Vercel project, domain DNS, or latest deployment is active. The local WebSocket server in [`server.ts`](server.ts) is not deployed as a persistent service by this build; see [Deployment](DEPLOYMENT.md) for the latest verification boundary.

Before deploying, run the checks above and configure production authentication values. Add `VITE_ARENA_WS_URL` only when a multiplayer WebSocket service is available. See the [deployment guide](DEPLOYMENT.md) for Vercel settings and optional analytics, and [authentication setup](docs/OIDC_AUTH.md) for broker registration and production access.

## Project map

| Path | Responsibility |
| --- | --- |
| [`src/`](src/) | React application, feature code, and client-side behavior |
| [`src/navigation/`](src/navigation/) | Shared page-navigation registry used by all navigation surfaces |
| [`src/editor/`](src/editor/) | Puck editor configuration and page loading |
| [`src/features/`](src/features/) | Feature modules with colocated UI and domain data |
| [`templates/`](templates/) | JSON page content and discovery metadata |
| [`api/`](api/) | Vercel API handlers, including authentication |
| [`server/`](server/) and [`server.ts`](server.ts) | Shared server logic and local Express/WebSocket development server |
| [`public/`](public/) | Static images and discovery files |
| [`docs/`](docs/) | Setup, editing, authentication, and architecture guides |
| [`wiki/`](wiki/) | Source pages for the GitHub wiki |

## Extend the site

For a new page, add its section key to [`src/types.ts`](src/types.ts), route and SEO metadata to [`src/seo/siteMetadata.ts`](src/seo/siteMetadata.ts), and its navigation entry to [`src/navigation/siteNavigation.ts`](src/navigation/siteNavigation.ts). The shared registry feeds navigation surfaces and the editor page list. For a Puck-editable page, also provide a matching JSON template, set `editable: true` in the navigation entry, and add the page ID to the server-side allowlist in [`server/editorApi.ts`](server/editorApi.ts).

For a custom page, colocate its view and data under `src/features/<feature>/`, export the public component from that feature's `index.ts`, and register its renderer in [`src/components/PageContent.tsx`](src/components/PageContent.tsx). Keep access rules at the app/API boundary rather than inside presentation components.

## Documentation

- [Deployment, GitHub Pages, and wiki publishing](DEPLOYMENT.md)
- [Search and IndexNow](SEARCH_AND_INDEXING.md)
- [Authentication setup](docs/OIDC_AUTH.md)
- [Page editor](docs/PAGE_EDITOR.md)
- [Editor architecture](docs/EDITOR_ARCHITECTURE.md)
- [Page content guide](docs/page-content-guide.md)
- [GitHub Pages project guide](https://aartisr.github.io/pcss-robotics/)
- [GitHub wiki](https://github.com/aartisr/pcss-robotics/wiki) (published separately; it can lag behind `wiki/`)
- [GitHub wiki source pages](wiki/)

## Credits

Begun by [Aarti S Ravikumar](https://ai-aarti.com/) of [PCSS II](https://saugus.pioneercss.org/) in service of the school robotics community. The [credits page](https://www.pcssiirobotics.org/credits/) recognizes people whose confirmed work helps it grow and who agree to be listed. Its current entries are maintained in [`src/features/credits/credits.ts`](src/features/credits/credits.ts).

## Authorship and AI acknowledgment

The original idea, direction, design, and responsibility for PCSS II Robotics belong to [**Aarti S Ravikumar**](https://ai-aarti.com/). AI tools assisted with development, testing, documentation, and refinement. The project's decisions and accountability remain with its author.
