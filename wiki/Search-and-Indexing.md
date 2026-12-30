[[Home]] · [[Local Development]] · [[Architecture]] · [[Page Editor]] · [[Authentication]] · [[Deployment]] · [[Arcade]]

# Search and indexing

This guide explains where search metadata comes from and how to preview IndexNow submissions. Correct source metadata and crawlable pages come first; IndexNow is only a notification.

## Sources of truth

| File or command | Role |
| --- | --- |
| `src/seo/siteMetadata.ts` | Canonical paths, page titles/descriptions, and discovery summaries. |
| `templates/<page>.json` | Editable page title/description and Puck data. |
| `scripts/generate-discovery-pages.ts` | Generates route HTML and `dist/sitemap.xml` during build. |
| `public/sitemap.xml` | Default local sitemap input for `npm run indexnow`; keep it aligned with indexable routes. |
| `docs/sitemap.xml` | Sitemap for the separate GitHub Pages project guide. |
| `public/robots.txt`, `public/llms.txt`, `public/llms-full.txt` | Optional discovery resources for the primary site. |

Do not edit generated files under `dist/` as source. Update metadata/templates, build, and inspect generated output instead.

## Preview and submit the primary site's routes

Build first, then preview the route-derived sitemap without network requests:

```sh
npm run build
npm run indexnow -- --sitemap dist/sitemap.xml --dry-run
```

After deployment, run `npm run search:check` from a network that can reach the canonical host. It checks live delivery, metadata, and the sitemap; it does not prove indexing or ranking.

After the website and its key file are deployed, submit:

```sh
npm run indexnow -- --sitemap dist/sitemap.xml
```

The script validates that sitemap URLs are HTTPS and share a host, removes duplicate URLs, checks the public key file, batches requests, and retries transient network/rate-limit/server failures. IndexNow's HTTP 200 or 202 acceptance does not guarantee indexing.

For selected pages, the script also accepts repeatable `--url` options. All URLs in an invocation must share a host; use that host's matching key file and key location. Preview before submitting:

```sh
npm run indexnow -- \
  --url https://www.pcssiirobotics.org/credits/ \
  --url https://www.pcssiirobotics.org/arcade/ \
  --dry-run
```

If no primary-site key file exists, create one with `npm run indexnow -- --init-key`, commit it, and deploy it before submission. Run `npm run indexnow -- --help` for all options. `--skip-key-verification` is only a workaround for a blocked live-key fetch; local file and host/scope checks still apply.

## Submit the companion guide separately

Do not mix URLs from the Vercel host and GitHub Pages in one submission. After Pages has deployed its sitemap and key file, run:

```sh
npm run indexnow -- \
  --sitemap docs/sitemap.xml \
  --key-file docs/d141232f237190f38691eb991d368c7f.txt \
  --key-location https://aartisr.github.io/pcss-robotics/d141232f237190f38691eb991d368c7f.txt
```

The Pages key location is scoped to `/pcss-robotics/` and must cover every URL in the Pages sitemap. See the [official IndexNow documentation](https://www.indexnow.org/documentation) for protocol details.

On 2026-12-30, the primary host resolved in DNS, but this environment's Zscaler proxy returned HTTP 403. Its live pages, sitemap, key, and submission receipt remain unverified here. Run `npm run search:check` from a network that can reach the site before submission.

## Good search hygiene

- Keep page titles, summaries, canonical URLs, and visible page content consistent.
- Add/remove indexable routes in metadata and keep the committed primary sitemap aligned.
- Submit after meaningful content/route changes, not repeatedly for unchanged pages.
- Treat `llms.txt` as optional orientation, not as a substitute for useful HTML or search engine requirements.
- Keep the signed-in Team route out of the sitemap and maintain its `noindex` directive.

**Back links:** [[Home]] · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository search guide](https://github.com/aartisr/pcss-robotics/blob/main/SEARCH_AND_INDEXING.md) · [Primary website](https://www.pcssiirobotics.org/)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
