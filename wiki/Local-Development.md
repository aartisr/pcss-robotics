[[Home]] · [[Architecture]] · [[Page Editor]] · [[Authentication]] · [[Deployment]] · [[Search and Indexing]] · [[Arcade]]

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

# Local development

This guide gets the application running from a clean checkout and explains which checks to run before sharing a change.

## Before you start

- Node.js **22.x**, as declared by `package.json` and used by CI. The lockfile's transitive `commander@15.1.0` dependency (via `katex`) declares Node.js `>=22.12.0`; using 22.12+ satisfies that dependency's engine declaration.
- npm.
- A local clone of the [PCSS II Robotics repository](https://github.com/aartisr/pcss-robotics).

Confirm the Node version, then install from the committed lockfile:

```sh
node --version
npm ci
```

## Start the full local app

From the repository root:

```sh
npm run dev
```

Open [http://localhost:3010](http://localhost:3010). The command starts `server.ts`, which serves the Vite application and mounts the local API and WebSocket behavior. Use `PORT` if you need a different port.

Most public pages work without sign-in. Team access and page editing require a working OIDC setup. Follow [[Authentication]] and the more detailed [repository authentication guide](https://github.com/aartisr/pcss-robotics/blob/main/docs/OIDC_AUTH.md) before testing protected flows.

## Verify your change

Run the same core checks used by continuous integration:

```sh
npm run lint
npm test
npm run build
```

| Command | What it checks |
| --- | --- |
| `npm run lint` | TypeScript type-checking without emitting files. |
| `npm test` | The repository's test suite. |
| `npm run build` | Vite production output, generated route/discovery pages, and Vercel output checks. |

To preview the built frontend, run `npm run preview` after a successful build. This serves static output only; it does not start the local API or WebSocket server. Use `npm run dev` when those endpoints are needed.

## Where to make common changes

- **Page copy and layout:** use Puck and the page JSON in `templates/`; see [[Page Editor]].
- **Navigation labels and surfaces:** `src/navigation/siteNavigation.ts`.
- **Route titles, canonical paths, and discovery details:** `src/seo/siteMetadata.ts`.
- **Feature UI and data:** `src/features/` for feature modules; shared site UI is under `src/components/`.
- **API and server behavior:** `api/` and `server/`.
- **Architecture or new pages:** see [[Architecture]] before adding route metadata or a new editable page.

## Troubleshooting

| Problem | First check |
| --- | --- |
| `npm ci` fails | Confirm Node.js 22.x is installed and that the public npm registry is reachable. Node.js 22.12+ also satisfies the locked `commander@15.1.0` dependency's engine declaration. |
| Port 3010 is unavailable | Choose a free port with `PORT`, then open the corresponding local URL. |
| TypeScript or test failures | Read the first failing file/diagnostic, fix the root cause, and rerun the focused command. |
| Team/editor sign-in fails | Verify the broker is running, the app origin and callback match the registered local client, and the server-side OIDC settings are present. |
| Editor cannot publish on Vercel | Local saves write templates to disk; deployed saves need GitHub Contents settings. See [[Page Editor]]. |

## Related guides and back links

- [Project README and complete setup](https://github.com/aartisr/pcss-robotics/blob/main/README.md)
- [GitHub Pages project guide](https://aartisr.github.io/pcss-robotics/)
- [Published wiki home](https://github.com/aartisr/pcss-robotics/wiki)
- [Live robotics website](https://www.pcssiirobotics.org/)

---

[[Home]] · [[Architecture]] · [[Page Editor]] · [[Authentication]] · [[Deployment]] · [[Search and Indexing]] · [[Arcade]]
