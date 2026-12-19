import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import * as oidc from 'openid-client';

type Identity = { sub: string; issuer: string; name?: string; email?: string; emailVerified?: boolean; hostedDomain?: string; exp: number };
type Flow = { verifier: string; state: string; nonce: string; returnTo: string; silent?: boolean; exp: number };
type AuthConfig = { issuer: string; clientId: string; clientSecret: string; clientAuthMethod: 'post' | 'basic'; identitySource: 'broker' | 'direct'; origin: string; key: Buffer; allowedEmails: string[]; requiredHostedDomain?: string; requiredEmailDomain?: string };
const SESSION_SECONDS = 8 * 60 * 60;
const FLOW_SECONDS = 5 * 60;
const list = (value?: string) => value?.split(',').map(item => item.trim().replace(/^["']|["']$/g, '')).filter(Boolean) ?? [];
const issuerName = (value: string) => value.replace(/\/$/, '');

export function getAuthConfig(env: NodeJS.ProcessEnv = process.env): AuthConfig | null {
  const { OIDC_ISSUER: issuer, OIDC_CLIENT_ID: clientId, OIDC_CLIENT_SECRET: clientSecret, OIDC_APP_ORIGIN: origin, OIDC_SESSION_SECRET: secret } = env;
  if (![issuer, clientId, clientSecret, origin, secret].every(Boolean)) return null;
  const issuerUrl = new URL(issuer!); const originUrl = new URL(origin!);
  if (env.OIDC_IDENTITY_SOURCE && !['broker', 'direct'].includes(env.OIDC_IDENTITY_SOURCE)) throw new Error('Invalid OIDC identity source.');
  const identitySource = env.OIDC_IDENTITY_SOURCE === 'broker' ? 'broker' : 'direct';
  const localIssuer = issuerUrl.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(issuerUrl.hostname);
  if ((issuerUrl.protocol !== 'https:' && !(identitySource === 'broker' && localIssuer)) || !['https:', 'http:'].includes(originUrl.protocol) || (originUrl.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(originUrl.hostname))) throw new Error('Invalid OIDC issuer or application origin.');
  const key = Buffer.from(secret!, 'base64url');
  if (key.length !== 32) throw new Error('OIDC_SESSION_SECRET must contain 32 random bytes encoded as base64url.');
  const clientAuthMethod = env.OIDC_CLIENT_AUTH_METHOD ?? 'post';
  if (clientAuthMethod !== 'post' && clientAuthMethod !== 'basic' || (identitySource === 'broker' && clientAuthMethod !== 'post')) throw new Error('Broker clients require client_secret_post.');
  const requiredEmailDomain = env.OIDC_REQUIRED_EMAIL_DOMAIN?.trim().toLowerCase() || undefined;
  if (requiredEmailDomain && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(requiredEmailDomain)) throw new Error('Invalid required email domain.');
  if (identitySource === 'broker' && !requiredEmailDomain) throw new Error('Broker mode requires OIDC_REQUIRED_EMAIL_DOMAIN.');
  return { issuer: issuerName(issuerUrl.href), clientId: clientId!, clientSecret: clientSecret!, clientAuthMethod, identitySource, origin: originUrl.origin, key, allowedEmails: list(env.OIDC_ALLOWED_EMAILS).map(email => email.toLowerCase()), requiredHostedDomain: identitySource === 'direct' ? env.OIDC_REQUIRED_HOSTED_DOMAIN?.trim().toLowerCase() || undefined : undefined, requiredEmailDomain };
}

function seal(value: Identity | Flow, key: Buffer) { const iv = randomBytes(12); const cipher = createCipheriv('aes-256-gcm', key, iv); const body = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]); return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url'); }
function open<T extends { exp: number }>(token: string | undefined, key: Buffer): T | null { try { if (!token) return null; const data = Buffer.from(token, 'base64url'); if (data.length < 29) return null; const decipher = createDecipheriv('aes-256-gcm', key, data.subarray(0, 12)); decipher.setAuthTag(data.subarray(12, 28)); const value = JSON.parse(Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString()) as T; return Number.isFinite(value.exp) && value.exp > Date.now() ? value : null; } catch { return null; } }
function cookieName(config: AuthConfig, kind: 'session' | 'flow') { return `${config.origin.startsWith('https:') ? '__Host-' : ''}pcss-oidc-${kind}`; }
function cookie(request: Request, name: string) { return request.headers.get('cookie')?.split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1); }
function cookieHeader(config: AuthConfig, kind: 'session' | 'flow', value: string, age: number) { return `${cookieName(config, kind)}=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${age}${config.origin.startsWith('https:') ? '; Secure' : ''}`; }
function safeReturnTo(value: string | null) { return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') && !/[\u0000-\u001f]/.test(value) ? value : '/'; }
export function registeredCallbackUrl(incoming: URL, redirectUri: string) { const callback = new URL(redirectUri); callback.search = incoming.search; return callback; }
function json(value: object, status = 200) { return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', Vary: 'Cookie' } }); }
function permitted(value: Identity, config: AuthConfig) { return (!config.requiredHostedDomain || value.hostedDomain?.toLowerCase() === config.requiredHostedDomain) && (!config.requiredEmailDomain || Boolean(value.emailVerified && value.email?.toLowerCase().endsWith(`@${config.requiredEmailDomain}`))); }
function identity(request: Request, config: AuthConfig): Identity | null { const value = open<Identity>(cookie(request, cookieName(config, 'session')), config.key); if (!value || issuerName(value.issuer) !== config.issuer || !permitted(value, config)) return null; return value; }
function editor(identityValue: Identity, config: AuthConfig) { return Boolean(identityValue.emailVerified && identityValue.email && config.allowedEmails.includes(identityValue.email.toLowerCase())); }

export function authState(request: Request) { const config = getAuthConfig(); if (!config) return { configured: false, authenticated: false, canEdit: false, user: null as { name?: string; email?: string } | null }; const value = identity(request, config); return { configured: true, authenticated: Boolean(value), canEdit: Boolean(value && editor(value, config)), user: value ? { name: value.name, email: value.email } : null }; }
type AuthFailure = 'config' | 'discovery' | 'authorization' | 'callback_state' | 'callback_error' | 'token_exchange' | 'email_policy';
function unavailable(request: Request, reason: AuthFailure) { const target = new URL('/', request.url); target.searchParams.set('auth', 'unavailable'); target.searchParams.set('reason', reason); return new Response(null, { status: 302, headers: { Location: target.href, 'Cache-Control': 'no-store' } }); }

export async function authHandler(request: Request, action: 'start' | 'callback' | 'session' | 'logout'): Promise<Response> {
  let config: AuthConfig | null; try { config = getAuthConfig(); } catch { return action === 'start' || action === 'callback' ? unavailable(request, 'config') : json({ error: 'Authentication is misconfigured.' }, 503); }
  if (!config) return action === 'start' || action === 'callback' ? unavailable(request, 'config') : json({ configured: false, authenticated: false, canEdit: false, broker: false, user: null }, action === 'session' ? 200 : 503);
  const url = new URL(request.url); if (url.origin !== config.origin) return json({ code: 'ORIGIN_MISMATCH', error: 'Invalid application origin.' }, 400);
  if (action === 'session') { const value = identity(request, config); return json({ configured: true, authenticated: Boolean(value), canEdit: Boolean(value && editor(value, config)), broker: config.identitySource === 'broker', role: value ? editor(value, config) ? 'editor' : 'member' : null, user: value ? { name: value.name, email: value.email } : null, ...(url.searchParams.get('diagnostics') === '1' ? { sessionCookiePresent: Boolean(cookie(request, cookieName(config, 'session'))) } : {}) }); }
  if (action === 'logout') { if (request.method !== 'POST' || request.headers.get('origin') !== config.origin) return json({ error: 'Invalid logout request.' }, 403); const logout = new URL('/logout', config.issuer); logout.searchParams.set('client_id', config.clientId); logout.searchParams.set('post_logout_redirect_uri', `${config.origin}/`); const response = json({ ok: true, logoutUrl: config.identitySource === 'broker' ? logout.href : undefined }); response.headers.append('Set-Cookie', cookieHeader(config, 'session', '', 0)); response.headers.append('Set-Cookie', cookieHeader(config, 'flow', '', 0)); return response; }
  if (request.method !== 'GET') return json({ error: 'Method not allowed.' }, 405);
  if (action === 'callback' && url.searchParams.has('error')) {
    const flow = open<Flow>(cookie(request, cookieName(config, 'flow')), config.key);
    if (!flow || flow.state !== url.searchParams.get('state')) return unavailable(request, 'callback_state');
    if (flow.silent && url.searchParams.get('error') === 'login_required') {
      const response = new Response(null, { status: 302, headers: { Location: new URL(flow.returnTo, config.origin).href, 'Cache-Control': 'no-store' } });
      response.headers.append('Set-Cookie', cookieHeader(config, 'flow', '', 0));
      response.headers.append('Set-Cookie', cookieHeader(config, 'session', '', 0));
      return response;
    }
    return unavailable(request, 'callback_error');
  }
  let stage: AuthFailure = 'discovery';
  try {
    const clientAuth = config.clientAuthMethod === 'basic' ? oidc.ClientSecretBasic(config.clientSecret) : oidc.ClientSecretPost(config.clientSecret);
    const client = await oidc.discovery(new URL(config.issuer), config.clientId, config.clientSecret, clientAuth, config.issuer.startsWith('http:') ? { execute: [oidc.allowInsecureRequests] } : undefined);
    const redirectUri = `${config.origin}/api/auth/callback`;
    stage = 'authorization';
    if (action === 'start') { const silent = config.identitySource === 'broker' && url.searchParams.get('silent') === '1' && url.searchParams.get('chooseAccount') !== '1'; const flow: Flow = { verifier: oidc.randomPKCECodeVerifier(), state: oidc.randomState(), nonce: oidc.randomNonce(), returnTo: safeReturnTo(url.searchParams.get('returnTo')), silent, exp: Date.now() + FLOW_SECONDS * 1000 }; const authorization = oidc.buildAuthorizationUrl(client, { redirect_uri: redirectUri, scope: 'openid profile email', response_type: 'code', code_challenge: await oidc.calculatePKCECodeChallenge(flow.verifier), code_challenge_method: 'S256', state: flow.state, nonce: flow.nonce, ...(silent ? { prompt: 'none' } : url.searchParams.get('chooseAccount') === '1' ? { prompt: config.identitySource === 'broker' ? 'login' : 'select_account' } : {}) }); const response = new Response(null, { status: 302, headers: { Location: authorization.href, 'Cache-Control': 'no-store' } }); response.headers.append('Set-Cookie', cookieHeader(config, 'flow', seal(flow, config.key), FLOW_SECONDS)); return response; }
    const flow = open<Flow>(cookie(request, cookieName(config, 'flow')), config.key); if (!flow || flow.state !== url.searchParams.get('state')) return unavailable(request, 'callback_state');
    stage = 'token_exchange';
    const tokens = await oidc.authorizationCodeGrant(client, registeredCallbackUrl(url, redirectUri), { pkceCodeVerifier: flow.verifier, expectedState: flow.state, expectedNonce: flow.nonce }); const claims = tokens.claims(); if (!claims?.sub || issuerName(claims.iss) !== config.issuer) throw new Error('Invalid identity token.');
    const value: Identity = { sub: claims.sub, issuer: claims.iss, name: typeof claims.name === 'string' ? claims.name : undefined, email: typeof claims.email === 'string' ? claims.email : undefined, emailVerified: claims.email_verified === true, hostedDomain: typeof claims.hd === 'string' ? claims.hd : undefined, exp: Date.now() + SESSION_SECONDS * 1000 };
    if (!permitted(value, config)) return unavailable(request, 'email_policy');
    const response = new Response(null, { status: 302, headers: { Location: new URL(flow.returnTo, config.origin).href, 'Cache-Control': 'no-store' } }); response.headers.set('Set-Cookie', cookieHeader(config, 'session', seal(value, config.key), SESSION_SECONDS)); return response;
  } catch (error) {
    const oauth = error && typeof error === 'object' ? error as { error?: unknown; status?: unknown } : null;
    console.error('[pcss-oidc] authentication failed', {
      stage,
      error: error instanceof Error ? error.name : 'unknown',
      oauthError: typeof oauth?.error === 'string' ? oauth.error : undefined,
      status: typeof oauth?.status === 'number' ? oauth.status : undefined,
    });
    return unavailable(request, stage);
  }
}
