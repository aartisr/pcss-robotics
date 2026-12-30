# Deployment and documentation publishing

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

## Primary website: Vercel

The [public project repository](https://github.com/aartisr/pcss-robotics) is configured in [`vercel.json`](vercel.json) as a Vite site. Keep the Vercel project root at the repository root so it detects `api/` and the Vercel configuration. Vercel installs dependencies with `npm ci`, runs `npm run build`, and serves `dist/`. The build generates discovery pages and verifies the generated output.

Use Node.js 22.x, as declared by `package.json` and used by CI. The lockfile's transitive `commander@15.1.0` dependency (via `katex`) declares Node.js `>=22.12.0`; using 22.12+ satisfies that dependency's engine declaration. Run these checks before deployment:

```sh
npm ci
npm run lint
npm test
npm run build
```

The repository configures [www.pcssiirobotics.org](https://www.pcssiirobotics.org/) as the primary canonical host and contains Vercel build settings. Repository files cannot confirm the external Vercel project, DNS records, or latest deployment. During this documentation review on 2026-12-30, `www.pcssiirobotics.org` did not resolve from the available environment; that observation does not establish a global outage. Verify DNS and the Vercel project before describing the URL as reachable. Authentication API handlers are in [`api/`](api/); the local WebSocket server in [`server.ts`](server.ts) is not deployed as a persistent service by this build.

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

The script derives the wiki repository from the `origin` remote, copies the Markdown files in `wiki/`, commits changed pages, and pushes them. It does not delete remote pages that are not present in the local source. The source directory is not synchronized automatically. At this review, the published wiki Home still listed only Local Development, Deployment, Search and Indexing, and Arcade; it had not been verified against the newer Architecture, Authentication, and Page Editor source pages. Treat those source pages as unpublished until the script has run and the remote wiki has been checked.

Open the [published GitHub wiki](https://github.com/aartisr/pcss-robotics/wiki) to verify the result. The wiki articles link back to this repository's canonical guides and the configured primary site URL.
