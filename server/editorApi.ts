import { config as loadDotenv } from 'dotenv';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { authState } from './auth.js';

// Local development mirrors Vite's env-file precedence without exposing secrets
// to the browser. Hosting-provided environment variables always take priority.
loadDotenv({ path: '.env.local', quiet: true });
loadDotenv({ path: '.env', quiet: true });

const ids = new Set(['home', 'robots', 'research', 'simulator', 'team', 'outreach', 'arcade', 'sponsors']);
const blocks = new Set(['Hero', 'SectionIntro', 'Paragraph', 'InsetNote', 'EngineeringTopic', 'CardGrid', 'Callout', 'Image', 'Columns', 'Feature', 'TeamRoster']);
function config() {
  return { token: process.env.GITHUB_CONTENT_TOKEN ?? '', repo: process.env.GITHUB_CONTENT_REPO ?? '', branch: process.env.GITHUB_CONTENT_BRANCH ?? 'main' };
}

function missingPublishConfig() {
  if (!process.env.VERCEL && process.env.NODE_ENV !== 'production') return [];
  const { token, repo } = config();
  return [!token && 'GITHUB_CONTENT_TOKEN', !repo && 'GITHUB_CONTENT_REPO'].filter(Boolean) as string[];
}

function oidcState(req: IncomingMessage) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(name, value);
  const protocol = typeof req.headers['x-forwarded-proto'] === 'string' ? req.headers['x-forwarded-proto'] : process.env.NODE_ENV === 'production' || process.env.VERCEL ? 'https' : 'http';
  return authState(new Request(`${protocol}://${req.headers.host ?? 'localhost'}${req.url ?? '/'}`, { method: req.method ?? 'GET', headers }));
}

function authenticated(req: IncomingMessage) {
  return oidcState(req).canEdit;
}

function send(res: ServerResponse, status: number, value: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(value));
}

async function body(req: IncomingMessage) {
  const parsed = (req as IncomingMessage & { body?: unknown }).body;
  if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
  let text = '';
  for await (const chunk of req) {
    text += chunk.toString();
    if (text.length > 1024 * 1024) throw new Error('Page is too large.');
  }
  return JSON.parse(text || '{}') as Record<string, unknown>;
}

function validData(data: unknown): data is { root: object; content: unknown[] } {
  if (!data || typeof data !== 'object') return false;
  const page = data as Record<string, unknown>;
  if (!page.root || typeof page.root !== 'object' || !Array.isArray(page.content) || page.content.length > 200) return false;
  const validBlock = (item: unknown, depth: number): boolean => {
    if (depth > 8 || !item || typeof item !== 'object') return false;
    const node = item as Record<string, unknown>;
    if (!blocks.has(String(node.type)) || !node.props || typeof node.props !== 'object') return false;
    return Object.values(node.props).every(value => !Array.isArray(value) || value.length <= 200 && value.every(entry => !entry || typeof entry !== 'object' || !('type' in entry) || validBlock(entry, depth + 1)));
  };
  return page.content.every(item => validBlock(item, 0));
}

async function githubPage(id: string) {
  const { token, repo, branch } = config();
  const endpoint = `https://api.github.com/repos/${repo}/contents/templates/${id}.json?ref=${encodeURIComponent(branch)}`;
  const response = await fetch(endpoint, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store' });
  if (!response.ok) throw new Error(`GitHub read failed (${response.status}).`);
  const file = await response.json() as { content: string; sha: string };
  return { data: JSON.parse(Buffer.from(file.content.replace(/\s/g, ''), 'base64').toString('utf8')), sha: file.sha, endpoint };
}

async function load(id: string) {
  const { token, repo } = config();
  if (token && repo) return (await githubPage(id)).data;
  return JSON.parse(await readFile(path.join(process.cwd(), 'templates', `${id}.json`), 'utf8'));
}

async function save(id: string, data: unknown) {
  const { token, repo, branch } = config();
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    const missing = missingPublishConfig();
    if (missing.length) throw new Error(`Publishing is unavailable. Set ${missing.join(' and ')} in the deployment environment and redeploy.`);
    const current = await githubPage(id);
    const response = await fetch(current.endpoint.split('?')[0], { method: 'PUT', headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `Update ${id} page from Puck editor`, content: Buffer.from(`${JSON.stringify(data, null, 2)}\n`).toString('base64'), sha: current.sha, branch }) });
    if (!response.ok) throw new Error(`GitHub publish failed (${response.status}).`);
    return;
  }
  await writeFile(path.join(process.cwd(), 'templates', `${id}.json`), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export async function editorApi(req: IncomingMessage, res: ServerResponse) {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
    const page = url.searchParams.get('page') ?? '';
    if (req.method === 'GET' && url.searchParams.get('session') === '1') { const state = oidcState(req); return send(res, 200, { ...state, authenticated: state.canEdit, memberAuthenticated: state.authenticated, missingPublishConfig: missingPublishConfig() }); }
    if (req.method === 'GET' && ids.has(page)) {
      if (page === 'team' && !oidcState(req).authenticated) return send(res, 401, { error: 'Sign in to view the team.' });
      return send(res, 200, await load(page));
    }
    if (req.method !== 'POST') return send(res, 404, { error: 'Not found.' });

    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Invalid request origin.' });
    const input = await body(req);
    if (input.action === 'login') return send(res, 410, { error: 'Use OIDC sign-in.' });
    if (input.action === 'logout') {
      return send(res, 200, { authenticated: false });
    }
    if (!authenticated(req)) return send(res, 401, { error: 'Sign in to publish.' });
    if (input.action !== 'save' || !ids.has(page) || !validData(input.data)) return send(res, 400, { error: 'Invalid page data.' });
    await save(page, input.data);
    return send(res, 200, { saved: true });
  } catch (error) {
    console.error('Editor API error:', error);
    return send(res, 500, { error: error instanceof Error ? error.message : 'Editor request failed.' });
  }
}
