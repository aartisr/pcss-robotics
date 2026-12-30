# Deployment and documentation publishing

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

## Primary website: Vercel

The [public project repository](https://github.com/aartisr/pcss-robotics) is configured in [`vercel.json`](vercel.json) as a Vite site. Keep the Vercel project root at the repository root so it detects `api/` and the Vercel configuration. Vercel installs dependencies with `npm ci`, runs `npm run build`, and serves `dist/`. The build generates discovery pages and verifies the generated output.

Use Node.js 22.12 or newer in the Node 22 release line and run these checks before deployment:

```sh
npm ci
npm run lint
npm test
npm run build
```

The production site is [www.pcssiirobotics.org](https://www.pcssiirobotics.org/), hosted on Vercel. Configure the domain in the Vercel project. Authentication API handlers are in [`api/`](api/); the local WebSocket server in [`server.ts`](server.ts) is not part of the Vercel build.

## Optional analytics

To enable PostHog, set `VITE_POSTHOG_KEY` to the public project key and, optionally, set `VITE_POSTHOG_HOST` to the matching HTTPS ingestion host (for example, `https://us.i.posthog.com` or `https://eu.i.posthog.com`). The default host is `https://us.i.posthog.com`. Set these in Vercel Project Settings → Environment Variables, then redeploy. No analytics script loads until a visitor accepts the site's analytics choice. The integration sends page views only, uses in-memory persistence, and disables autocapture, session recordings, surveys, and person profiles. A visitor can change the choice from the footer. Browsers sending Global Privacy Control are not tracked. These variables are public build-time configuration, not secrets.

Microsoft Clarity is not configured in this project. The production build also runs [`scripts/verify-vercel-output.mjs`](scripts/verify-vercel-output.mjs).

## GitHub Pages companion guide

The Pages workflow publishes the contents of `docs/` from the public repository. It runs when files in `docs/` or the Pages workflow change on `main`, and it can also be started manually. GitHub Pages is a companion project guide, not the primary robotics website.

1. In repository **Settings → Pages**, set the source to **GitHub Actions**.
2. Push a change to `docs/` on `main`, or run **Actions → Publish GitHub Pages → Run workflow**.
3. Use the deployment URL shown by the workflow. Keep the primary website on Vercel.

The [GitHub Pages project guide](https://aartisr.github.io/pcss-robotics/) has its own canonical URLs, sitemap, and IndexNow key. See [Search and Indexing](SEARCH_AND_INDEXING.md) to submit its sitemap.

## GitHub wiki

The maintained wiki source pages are in [`wiki/`](wiki/). GitHub stores its wiki in a separate repository, so changes in this repository do not publish automatically.

1. In repository **Settings → General → Features**, enable **Wikis**.
2. Open the **Wiki** tab and create the first **Home** page to initialize the wiki repository.
3. Authenticate GitHub access, then run:

   ```sh
   bash scripts/publish-wiki.sh
   ```

The script derives the wiki repository from the `origin` remote, copies the Markdown files in `wiki/`, commits changed pages, and pushes them. It does not delete remote pages that are not present in the local source.

Open the [published GitHub wiki](https://github.com/aartisr/pcss-robotics/wiki) to verify the result. The wiki articles link back to this repository's canonical guides and the live site.
