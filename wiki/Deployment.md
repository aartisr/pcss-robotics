[[Home]] · [[Local Development]] · [[Architecture]] · [[Page Editor]] · [[Authentication]] · [[Search and Indexing]] · [[Arcade]]

# Deployment and publishing

This project publishes three separate destinations. Deploy each one with the workflow that owns it; publishing the application does not automatically publish the wiki.

| Destination | Purpose | Publisher |
| --- | --- | --- |
| [www.pcssiirobotics.org](https://www.pcssiirobotics.org/) | Primary public robotics website | Vercel |
| [GitHub Pages project guide](https://aartisr.github.io/pcss-robotics/) | Companion developer and maintainer guide | GitHub Actions workflow |
| [GitHub wiki](https://github.com/aartisr/pcss-robotics/wiki) | Short task-oriented articles | `scripts/publish-wiki.sh` |

## 1. Prepare and deploy the primary site

Before deploying, run:

```sh
npm ci
npm run lint
npm test
npm run build
```

The Vercel project should use the repository root. `vercel.json` selects Vite, `npm run build`, and `dist/`. The build also generates static discovery pages and verifies the Vercel output. Use Node.js 22.x, as declared by `package.json` and used by CI. The lockfile's transitive `commander@15.1.0` dependency (via `katex`) declares Node.js `>=22.12.0`; using 22.12+ satisfies that dependency's engine declaration.

The repository configures `www.pcssiirobotics.org` as the canonical host, but it cannot prove the external Vercel project or DNS is active. During the review on 2026-12-30, the hostname did not resolve from the available environment; this is not proof of a global outage. Verify DNS and deployment before describing the URL as reachable.

Configure production authentication in Vercel's server-side environment. If the deployed Puck editor must publish templates, configure `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO`; optionally set `GITHUB_CONTENT_BRANCH` (default `main`). Never expose server credentials through `VITE_` variables. See the [deployment guide](https://github.com/aartisr/pcss-robotics/blob/main/DEPLOYMENT.md), [[Authentication]], and [[Page Editor]] for exact setup.

After deploy, check the primary URL, the relevant public routes, and `/api/auth/session`. If online arcade multiplayer is enabled, verify its separate WebSocket service too; the local `server.ts` is not deployed with the Vercel static site.

## 2. Publish the GitHub Pages guide

The `.github/workflows/pages.yml` workflow uploads the `docs/` directory. It runs on pushes to `main` that change `docs/**` or the Pages workflow, and it supports manual dispatch.

1. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the source.
2. Push guide changes to `main`, or run **Actions → Publish GitHub Pages → Run workflow**.
3. Wait for the workflow to complete and open the Pages URL shown in its deployment environment.
4. Verify the home page and guide navigation; confirm that the sitemap contains the published pages.

The expected URL is [aartisr.github.io/pcss-robotics](https://aartisr.github.io/pcss-robotics/). The companion guide is not the primary robotics website and should not replace its Vercel domain.

## 3. Publish the GitHub wiki

The maintained wiki source is the `wiki/` directory in the main repository. GitHub hosts the published wiki in a separate repository.

1. Enable **Wikis** under **Settings → General → Features**.
2. Open the **Wiki** tab and create the initial Home page if needed; this initializes the separate wiki repository.
3. Ensure GitHub authentication is available in your terminal.
4. From the project root, run:

   ```sh
   bash scripts/publish-wiki.sh
   ```

The script derives the wiki remote from `origin`, copies the local `wiki/*.md` files, commits changed pages, and pushes. It leaves remote pages not present in the local source untouched. Check the [published wiki](https://github.com/aartisr/pcss-robotics/wiki) after the push.

## Post-publish checklist

- Confirm the deployment workflow completed successfully.
- Open the deployed site URL or guide, not just the build preview.
- Check that internal links, breadcrumbs, and back links return to the guide home, repository, wiki, and configured primary site URL.
- For route changes, verify canonical metadata and sitemap output; see [[Search and Indexing]].
- For editor changes, verify that authorization remains server-side and that saves target the expected environment.

---

**Canonical details:** [Repository deployment guide](https://github.com/aartisr/pcss-robotics/blob/main/DEPLOYMENT.md) · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository README](https://github.com/aartisr/pcss-robotics/blob/main/README.md)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
