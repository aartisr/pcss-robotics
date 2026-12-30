# Search and indexing

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

## Primary website

The production build generates a canonical page for every route from [`src/seo/siteMetadata.ts`](src/seo/siteMetadata.ts) and each page's template. Public routes include a readable HTML summary and crawlable links before JavaScript loads; React hides that summary when the app mounts. The signed-in Team route and page editor have `noindex` directives, and Team is excluded from the sitemap. The build writes `sitemap.xml` into `dist/` and checks that it matches the committed [`public/sitemap.xml`](public/sitemap.xml), which is the default IndexNow input.

Search metadata, canonical URLs, structured data, and discovery output should be updated through the site metadata and template sources rather than by editing generated files in `dist/`.

## IndexNow for the primary website

Build the site and deploy it, including its public key file, before submitting URLs. Use the generated sitemap so the submission matches the current route metadata. Preview the URLs without network requests:

**Availability check:** On 2026-12-30, `www.pcssiirobotics.org` resolved in DNS, but HTTP requests from the available environment received a Zscaler 403 response. The live pages, sitemap, key, and IndexNow receipt could not be independently verified here. Check them from a network that can reach the site.

```sh
npm run build
npm run indexnow -- --sitemap dist/sitemap.xml --dry-run
```

After deployment, run the read-only live check:

```sh
npm run search:check
```

It checks that the canonical `www` host serves the built sitemap, robots file, public page summaries, and noindex routes. A redirect from `www` to the apex host fails this check because the site's canonical URLs use `www`. For a local preview, run `npm run preview` in one terminal and `npm run search:check -- http://localhost:4173` in another. A passing check confirms delivery and metadata, not indexing.

The scheduled [Search delivery health workflow](.github/workflows/search-health.yml) runs the same check daily and can also be started manually in GitHub Actions. Investigate a failed run before submitting or resubmitting URLs; the workflow reports delivery failures, not search ranking.

Submit the URLs after the pages and key file are live:

```sh
npm run indexnow -- --sitemap dist/sitemap.xml
```

The script reads `public/sitemap.xml` by default. For selected pages, pass `--url` once per page; direct URLs can also be combined with an explicit `--sitemap`:

```sh
npm run indexnow -- \
  --url https://www.pcssiirobotics.org/credits/ \
  --url https://www.pcssiirobotics.org/arcade/ \
  --dry-run
```

All URLs in one invocation must belong to the same host. The script checks the key file is reachable on that host, deduplicates URLs, and submits them in batches. It accepts IndexNow HTTP 200 or 202 responses and retries transient network, rate-limit, and server failures. Acceptance does not guarantee indexing. Submit after publishing changed pages rather than repeatedly submitting unchanged URLs.

If there is no primary-site key file yet, create one with `npm run indexnow -- --init-key`, commit it, and deploy it before submitting. Use `npm run indexnow -- --help` for all options. `--skip-key-verification` is available only when the live-key check is blocked by a network proxy; the submitted sitemap and key location must still satisfy the script's host and path checks.

## GitHub Pages companion guide

The GitHub Pages companion guide has a separate host, sitemap, and key file. Submit its sitemap separately because IndexNow submissions must contain URLs from one host:

```sh
npm run indexnow -- \
  --sitemap docs/sitemap.xml \
  --key-file docs/d141232f237190f38691eb991d368c7f.txt \
  --key-location https://aartisr.github.io/pcss-robotics/d141232f237190f38691eb991d368c7f.txt
```

Run this only after the Pages workflow has deployed the sitemap and key file. The key location is scoped to the `/pcss-robotics/` path. IndexNow reference: [IndexNow documentation](https://www.indexnow.org/documentation).

## Search engine webmaster tools

Sitemaps help search engines discover canonical URLs; they do not guarantee that a URL will be crawled, indexed, or shown in results. Submit the production sitemap directly in the webmaster tools for each host after deployment:

1. Verify ownership of `https://www.pcssiirobotics.org/` in [Google Search Console](https://search.google.com/search-console/) and [Bing Webmaster Tools](https://www.bing.com/webmasters/).
2. Submit `https://www.pcssiirobotics.org/sitemap.xml` in each service's sitemap area.
3. If you want the GitHub Pages guide indexed as a separate property, verify `https://aartisr.github.io/pcss-robotics/` and submit `https://aartisr.github.io/pcss-robotics/sitemap.xml` there as well.
4. Check each service's sitemap and URL inspection/reporting tools after submission. Fix reported fetch, canonical, or robots issues in the source, deploy, and request a recrawl when the service offers that option.

Verification, sitemap submission, and recrawl requests require access to the relevant external webmaster accounts; they are not performed by this repository's build or publish workflows. Google documents its [sitemap submission and monitoring](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) and Bing provides [Webmaster Tools](https://www.bing.com/webmasters/).

## Publish useful answers and measure them

- Publish original, approved project details: the question, design choices, evidence or test method, result, limitations, and date. Use descriptive headings and links to primary learning sources. Do not present an educational simulator as measured team performance.
- Keep public answers visible in page HTML. The signed-in Team roster is intentionally not a search landing page. Add new public material through the page metadata, template, and feature sources, then check the generated HTML and sitemap.
- Add Event structured data only for a confirmed event with the required venue address and current details. The current catalog is historical and does not emit Event markup.
- After publishing, compare indexed pages, queries, clicks, and crawl/canonical issues in Search Console and Bing Webmaster Tools. Where available, review Google's generative AI performance reports and compare with consented site page views. Use those observations to improve pages that answer real questions.

Google's [AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) says foundational SEO and unique, useful content matter more than special GEO/AEO markup; it does not use `llms.txt` as a ranking signal. Keep `llms.txt` as an optional orientation file for systems that choose to read it.

## AI search crawlers

`public/robots.txt` allows compliant crawlers through its wildcard group and explicitly allows `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, and `ClaudeBot`. These directives are crawl preferences, not access controls or indexing guarantees. A crawler's policies, availability, and product use can change; consult the provider's current documentation before relying on a particular user-agent.

OpenAI distinguishes `OAI-SearchBot`, used to discover and surface sites in ChatGPT search, from `GPTBot`, which is associated with potential model training. `ChatGPT-User` represents user-initiated visits and is not the automatic search crawler. Search visibility does not require allowing every training-oriented crawler. Keep the public site's `robots.txt` intentional, and do not treat robots directives as protection for private data.

The site can provide accessible HTML, descriptive titles, canonical URLs, crawlable internal links, and structured metadata. Search engines and AI products decide independently whether and how to crawl, index, cite, or display those pages; no repository change can guarantee discovery or attribution in their results.
