import { readFileSync } from 'node:fs';

const sourceSitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
const urls = [...sourceSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!urls.length) throw new Error('The committed sitemap has no URLs.');

const canonicalOrigin = new URL(urls[0]).origin;
const targetOrigin = new URL(process.argv[2] ?? canonicalOrigin).origin;
const paths = urls.map((url) => {
  const parsed = new URL(url);
  if (parsed.origin !== canonicalOrigin) throw new Error(`Sitemap URL uses another host: ${url}`);
  return parsed.pathname;
});

async function get(path) {
  const response = await fetch(new URL(path, targetOrigin), { signal: AbortSignal.timeout(12000) });
  const finalUrl = new URL(response.url);
  if (response.status !== 200) {
    throw new Error(`${path}: HTTP ${response.status} (server: ${response.headers.get('server') ?? 'unknown'})`);
  }
  if (finalUrl.origin !== targetOrigin || finalUrl.pathname !== path) {
    throw new Error(`${path}: redirected to ${response.url}; check the Vercel domain preference and route settings`);
  }
  return response.text();
}

const robots = await get('/robots.txt');
if (!robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`)) {
  throw new Error('Live robots.txt does not advertise the canonical sitemap.');
}
const liveSitemap = await get('/sitemap.xml');
const liveUrls = [...liveSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (liveUrls.length !== urls.length || urls.some((url) => !liveUrls.includes(url))) {
  throw new Error('Live sitemap differs from public/sitemap.xml; deploy the current build before submitting URLs.');
}

for (const path of paths) {
  const html = await get(path);
  if (!html.includes(`<link rel="canonical" href="${canonicalOrigin}${path}"`) ||
      !html.includes('<meta name="robots" content="index,follow,max-image-preview:large"') ||
      !html.includes('<main id="discovery-content"')) {
    throw new Error(`${path}: missing canonical URL, indexability, or readable initial HTML`);
  }
  console.log(`OK ${path}`);
}

for (const path of ['/team/', '/admin/']) {
  const html = await get(path);
  if (!html.includes('<meta name="robots" content="noindex,')) {
    throw new Error(`${path}: private or editor route lacks a noindex directive`);
  }
  console.log(`OK ${path} (noindex)`);
}

console.log(`Search checks passed for ${targetOrigin}. This checks delivery and metadata, not indexing or ranking.`);
