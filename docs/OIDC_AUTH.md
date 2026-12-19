# Central authentication for PCSS II Robotics

This site uses `pcssclubs-auth` as its OpenID Connect (OIDC) issuer. The browser travels from Robotics to the broker, then to the school's identity provider when needed, and back to Robotics. The broker maintains the shared sign-in; Robotics maintains its own host-only session and decides who may see Team or publish pages. Other club sites need their own broker client and local authorization policy.

## Localhost and production at a glance

| | Localhost | Production example |
| --- | --- | --- |
| Broker issuer | `http://localhost:4000` | `https://auth.pcssclubs.org` |
| Robotics origin | `http://localhost:3010` | `https://pcssii.robotics.pcssclubs.org` |
| Broker client ID | `robotics-3010` memory fixture, or a dedicated `robotics-local` client | Dedicated `robotics-prod` client |
| Robotics callback registered with broker | `http://localhost:3010/api/auth/callback` | `https://pcssii.robotics.pcssclubs.org/api/auth/callback` |
| Robotics logout return registered with broker | `http://localhost:3010/` | `https://pcssii.robotics.pcssclubs.org/` |
| Broker callback registered with school provider | `http://localhost:4000/callback` | `https://auth.pcssclubs.org/callback` |
| Where Robotics settings live | Ignored `.env.local` | Hosting provider's server-side Production variables |

The production host is the deployed Robotics domain. Confirm that DNS and the Vercel project's domain match before registering the client. A local client ID, secret, or session secret must never be copied to production.

For automatic SSO, deploy the broker update that accepts OIDC `prompt=none` **before** deploying this Robotics update. The portal must use that same broker as its issuer. Give Robotics its own registered broker client ID and secret, and register the exact Robotics callback shown above. Then deploy the portal link update. The silent check cannot complete against an older broker that rejects `prompt=none`.

## Access model

| Visitor | Team page and Team API | Puck editor and publishing API |
| --- | --- | --- |
| Signed out | Sign-in gate; Team data returns 401 | Denied |
| Verified `@pioneercss.org` member | Allowed | Denied |
| Verified member on `OIDC_ALLOWED_EMAILS` | Allowed | Allowed |
| Outside-domain or unverified account | Denied | Denied |

The broker ID token contains `sub`, optional `name`, and, with the `email` scope, `email` and `email_verified`. It does **not** contain Google's `hd` claim. Robotics checks the verified email domain during callback and whenever it reads a stored session. Editor access requires an exact, case-insensitive match of the verified email in `OIDC_ALLOWED_EMAILS`; subject IDs and broad edit policies do not grant access.

The active server implementation is [`server/auth.ts`](../server/auth.ts). The four Vercel route handlers live in [`api/auth/`](../api/auth/); Vite mounts the same handler in local development. [`server/editorApi.ts`](../server/editorApi.ts) checks the local session again on Team reads and all publishing requests. Browser state and navigation are in [`src/context/AuthContext.tsx`](../src/context/AuthContext.tsx). The older `src/server/auth.ts` path re-exports the same handler.

## Local setup: one Robotics site

The checked-in broker memory store includes a **development-only** client with ID `robotics-3010`, secret `local-robotics-3010-secret`, callback `http://localhost:3010/api/auth/callback`, and logout return `http://localhost:3010/`. The ignored [`.env.local`](../.env.local) in this checkout is configured for that fixture and has a separate, generated Robotics session secret. It preserves the other local app settings. Add a verified school email address to `OIDC_ALLOWED_EMAILS` before testing Puck.

1. In `pcssclubs-auth`, set `AUTH_ORIGIN=http://localhost:4000`, `AUTH_STORAGE=memory`, upstream provider credentials, `AUTH_SESSION_SECRET`, and `AUTH_ALLOWED_EMAIL_DOMAINS=pioneercss.org`. The upstream provider must register **the broker callback** `http://localhost:4000/callback`. Start it with `npm run dev`.
2. Check `http://localhost:4000/health/ready` and `http://localhost:4000/.well-known/openid-configuration`. Discovery must report issuer `http://localhost:4000`.
3. In this repository, run `npm run dev` and open `http://localhost:3010/api/auth/session`. Before sign-in it should report `configured: true` and `authenticated: false`.
4. Sign in to the portal using the same local broker, then open `http://localhost:3010/` in the same browser. Robotics makes one silent broker check and returns through `/api/auth/callback` without another sign-in click. Recheck `/api/auth/session`; a school member should have `role: "member"`. An allowlisted editor should have `role: "editor"` and `canEdit: true`. In a fresh signed-out browser, the silent check returns to the public page and the Team sign-in button remains available.
5. Open `/admin/` after signing in to the portal with the same broker. Robotics automatically checks the broker and opens Puck when that verified email is on this site's editor allowlist. An ordinary member sees an access message with **Use another account**. Test **Sign out of Robotics** as well. It clears only the Robotics session. Return from the portal to confirm the shared broker session signs the same account back in without a Google chooser.

The broker also retains its earlier `robotics` fixture for `localhost:3000`. These fixtures are local only; the memory store cannot register arbitrary clients. For a realistic multi-site test, configure the broker with PostgreSQL and provision a distinct client for each site. See the portal's [individual club integration guide](../../../aarti/pcss-clubs/docs/connect-club-sites-to-central-login.md).

## Register a dedicated client

Use one client per site and environment. With the broker configured for PostgreSQL and migrations applied, provision Robotics from the broker repository:

```sh
npm run db:migrate
npm run client:provision -- \
  --client-id robotics-local \
  --display-name "PCSS II Robotics local" \
  --redirect-uri http://localhost:3010/api/auth/callback \
  --logout-uri http://localhost:3010/
```

The command prints the client secret once. Set that ID and secret in Robotics' `.env.local`, replacing the fixture pair. If the ID already exists, use its saved secret or rotate it with `npm run client:rotate -- --client-id robotics-local`. Do not reuse a client secret across sites. The callback is registered with the **broker**; the broker's own `/callback` is registered with the upstream provider.

## Environment reference

Use [`.env.example`](../.env.example) as the template. OIDC values are server-side; never use a `VITE_` prefix for a secret. Process environment values take priority over local dotenv files in development. Restart the server after editing `.env.local`.

| Variable | Local fixture | Production meaning |
| --- | --- | --- |
| `OIDC_IDENTITY_SOURCE` | `broker` | Keep `broker`; `direct` is only for an intentional rollback |
| `OIDC_ISSUER` | `http://localhost:4000` | Exact HTTPS broker issuer, such as `https://auth.pcssclubs.org` |
| `OIDC_CLIENT_ID` | `robotics-3010` | This site's registered broker client ID |
| `OIDC_CLIENT_SECRET` | `local-robotics-3010-secret` | Secret for that client, held only by Robotics' server |
| `OIDC_APP_ORIGIN` | `http://localhost:3010` | Exact public Robotics origin, with no path |
| `OIDC_SESSION_SECRET` | Generated 32-byte base64url value | Fresh value for this site and environment; never copy the broker secret |
| `OIDC_REQUIRED_EMAIL_DOMAIN` | `pioneercss.org` | Required verified member email domain |
| `OIDC_ALLOWED_EMAILS` | Empty until editors are approved | Comma-separated verified editor email addresses |

Broker clients use `client_secret_post`; leave `OIDC_CLIENT_AUTH_METHOD` unset. `OIDC_REQUIRED_HOSTED_DOMAIN` applies only to direct-provider mode and does not authorize broker users. The broker's `AUTH_ALLOWED_EMAIL_DOMAINS` adds a boundary at the central service; Robotics still enforces its own member and editor rules.

Generate a new Robotics session secret with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

The site also has unrelated `GEMINI_API_KEY`, `APP_URL`, optional analytics/arcade settings, and `GITHUB_CONTENT_*` publishing settings. `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` belong to the retired password editor and are no longer used. See [page editor setup](PAGE_EDITOR.md) for publishing configuration.

## Production and staging

Choose a fixed HTTPS host for each deployment. The production example below uses the deployed host, `https://pcssii.robotics.pcssclubs.org`; confirm the actual DNS and deployment host before provisioning. Register exact URIs, including scheme and trailing slash:

```text
Broker issuer:  https://auth.pcssclubs.org
Robotics origin: https://pcssii.robotics.pcssclubs.org
Callback:        https://pcssii.robotics.pcssclubs.org/api/auth/callback
Logout return:   https://pcssii.robotics.pcssclubs.org/
```

Configure the broker's production PostgreSQL database, apply migrations, and register the Robotics client from the **broker repository** with its production environment loaded:

```sh
npm run db:migrate
npm run client:provision -- \
  --client-id robotics-prod \
  --display-name "PCSS II Robotics production" \
  --redirect-uri https://pcssii.robotics.pcssclubs.org/api/auth/callback \
  --logout-uri https://pcssii.robotics.pcssclubs.org/
```

Provision only once per client ID. The command prints the secret once. Put it in the Robotics hosting provider's **Production** server-side environment with these settings:

```dotenv
OIDC_IDENTITY_SOURCE=broker
OIDC_ISSUER=https://auth.pcssclubs.org
OIDC_CLIENT_ID=robotics-prod
OIDC_CLIENT_SECRET=<secret printed for robotics-prod>
OIDC_APP_ORIGIN=https://pcssii.robotics.pcssclubs.org
OIDC_SESSION_SECRET=<new production-only 32-byte base64url secret>
OIDC_REQUIRED_EMAIL_DOMAIN=pioneercss.org
OIDC_ALLOWED_EMAILS=<comma-separated approved editor addresses>
```

The ignored [`.env.prod`](../.env.prod) contains these production values and a generated Robotics session secret. It intentionally leaves `OIDC_CLIENT_SECRET` empty until the `robotics-prod` client is provisioned; that secret cannot be inferred from the broker. Set `OIDC_ALLOWED_EMAILS` to the approved editor addresses in Vercel. `.env.prod` is a reference for copying values into the hosting provider's **server-side Production environment**; the app does not load it automatically. Do not copy the local fixture secret or expose any secret through a `VITE_` variable. `OIDC_CLIENT_AUTH_METHOD=post` selects the broker's supported `client_secret_post` method. Set `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO` separately if editors must publish on Vercel; see [page editor setup](PAGE_EDITOR.md). Staging gets its own fixed host, broker client, client secret, and Robotics session secret.

Redeploy after setting the environment. Check `https://auth.pcssclubs.org/health/ready`, broker discovery, and the broker JWKS endpoint, then open `https://pcssii.robotics.pcssclubs.org/api/auth/session` before sign-in. It should report `configured: true` and `authenticated: false`. Complete a real browser login from the production Robotics host, verify member and editor permissions, account switching, and logout. A ready broker alone does not prove that the school provider callback or Robotics client registration works.

Existing Robotics sessions from a different issuer will need a new sign-in. Keep broker signing keys and client registration stable during rollout. The application requires HTTPS issuers except local `localhost` or `127.0.0.1` broker development; the app origin may use HTTP only on those local hosts.

## Protocol and session behavior

On public pages, Robotics checks its own session first. When it has no session, it makes one top-level OIDC `prompt=none` trip through the broker. An existing broker session from `pcssclubs.org` yields a Robotics session for that same school account without a second click or Google prompt. Without a broker session, the broker returns `login_required`, Robotics stays signed out, and the public pages remain available. A short browser guard prevents a redirect loop. The portal's Robotics link adds `?sso=1` to request a fresh broker check even if Robotics holds an older local session; that query is removed before the return page loads. If the broker has no session, Robotics keeps its existing local session. A portal session alone cannot silently re-create an expired broker session.

While the Robotics session and silent broker flow are being checked, a centered [authentication loading overlay](AUTH_LOADING_UX.md) dims the page and makes its controls inert. A failed session request releases the public page after an eight-second deadline; Team and editor APIs remain protected on the server.

The site footer's **Edit site** link opens `/admin/`. That route still starts a normal broker flow when Robotics does not yet have editor access. A one-time browser guard prevents a failed or denied editor flow from redirecting repeatedly; the user can retry from the access screen, and automatic retry becomes available again after five minutes. Robotics applies its own editor allowlist after any SSO login.

1. `GET /api/auth/start` creates a five-minute encrypted, HttpOnly flow cookie with PKCE verifier, state, nonce, and a same-site return path. It redirects to broker `/authorize` with `openid profile email`. Automatic checks add `silent=1`, which sends `prompt=none` to the broker.
2. A normal sign-in can reach the school provider if needed. A silent check never opens a school-provider prompt: it reuses an existing broker session or returns `login_required` to Robotics. Every club still completes its own authorization code exchange before creating its local session.
3. `GET /api/auth/callback` checks the flow and state, exchanges the one-time code server-side with `client_secret_post`, and lets `openid-client` validate the signed ID token, issuer, audience, expiry, and nonce. Robotics then applies its verified school email rule and creates an eight-hour encrypted, HttpOnly, host-only session cookie. The callback sends one `Set-Cookie` header for the session; the short-lived flow cookie expires after five minutes.
4. `GET /api/auth/session` exposes only the local role and basic user display fields. Protected server endpoints read the same cookie and reapply current member and editor policy. Provider tokens and client secrets never reach browser code.
5. **Use another account** sends `prompt=login` to the broker. `POST /api/auth/logout` requires the site's Origin and clears only Robotics session and flow cookies. The browser suppresses automatic sign-in after that local logout; an explicit sign-in or a new portal link can start it again. To end the shared broker session, sign out on Pioneer Clubs. Existing local sessions on other club sites are separate and must be signed out there too.

The old `POST /api/editor` action `logout` does not clear an OIDC session. Use `/api/auth/logout` through the site UI.

## Verification and troubleshooting

Run `npm run lint` and `npm test`. The broker-specific tests cover local issuer validation, member and editor separation, denied email, and logout response. Then exercise a browser flow against the actual broker and upstream provider; unit tests cannot prove client registration or provider callback settings. Check member, editor, unverified/outside account, account switching, and logout. Verify an ordinary member gets 401 from a direct publishing request.

For the deployed site, open `https://pcssii.robotics.pcssclubs.org/api/auth/session` first. If it reports `configured: false`, set all required `OIDC_*` values in **Vercel Production environment variables**, especially the broker client secret, then redeploy; the ignored `.env.prod` is never uploaded. A 503 means the values are present but invalid. If it reports `configured: true`, open `/api/auth/start` and check whether it redirects to the broker. A redirect back with `auth=unavailable` can also mean broker discovery failed, the callback/client registration was rejected, the flow cookie was lost, or the signed-in account failed the verified school email rule. Check the Robotics function logs and broker logs for the matching request. The Robotics production origin must be exactly `https://pcssii.robotics.pcssclubs.org`, and the broker client callback must be exactly `https://pcssii.robotics.pcssclubs.org/api/auth/callback`.

After the diagnostic build is deployed, the `reason` query parameter distinguishes these failures without exposing credentials: `config` means invalid server settings; `discovery` means Robotics could not read valid OIDC metadata from the broker; `authorization` means Robotics could not construct its redirect; `callback_error` means the broker returned an error; `callback_state` means the short-lived browser flow cookie or state was missing or invalid; `token_exchange` means the code or ID token failed; and `email_policy` means the authenticated account did not have a verified email in the required school domain. The Vercel function log also records the stage, error class, OAuth error code, and HTTP status for thrown errors. A `ResponseBodyError` is an OAuth JSON error from the broker; its stage and OAuth code distinguish discovery from token exchange and invalid client credentials from other failures.

| Symptom | Check |
| --- | --- |
| `configured: false` | Required OIDC values are missing from the server runtime; restart after editing local env |
| `role: null` after a successful callback | Open `/api/auth/session?diagnostics=1` in the same browser. `sessionCookiePresent: false` points to cookie delivery or a different hostname; `true` points to session validation or differing runtime settings. No cookie value is returned. |
| Portal shows a signed-in user, but Robotics asks for Google after **Sign in for Team** | Robotics' silent broker check did not find an active broker session. The portal's own cookie cannot establish a broker session. Confirm both Vercel deployments use `OIDC_IDENTITY_SOURCE=broker` and `OIDC_ISSUER=https://auth.pcssclubs.org`, and that the broker has not been signed out in this browser. Older Robotics releases signed out of the broker while leaving the portal's local session intact; deploy the local-only sign-out update, then sign in to the portal once to establish a fresh broker session. |
| Sign-in redirects to `/?auth=unavailable` | Broker reachability, discovery, client registration, callback match, and server logs |
| Broker `invalid_client_or_redirect_uri` | Client ID and exact callback scheme, host, port, and path |
| Token exchange `invalid_client` | Matching client secret and `client_secret_post` |
| Token exchange `invalid_grant` on Vercel | The broker must register `/api/auth/callback` exactly. Vercel may deliver `/api/auth/callback/` with `trailingSlash: true`; Robotics sends the registered callback URL during token exchange. Deploy the current version. |
| Everyone is denied Team | Verified email and `OIDC_REQUIRED_EMAIL_DOMAIN`; broker tokens have no `hd` |
| Member cannot edit | Add an approved verified email or broker subject to this site's editor allowlist |
| Account switch fails | Broker expects `prompt=login` |
| Logout fails at broker | Register the exact Robotics root as a logout URI |
| Local HTTP discovery fails | Use local `localhost` or `127.0.0.1` issuer; non-local issuers require HTTPS |

For broker operations and key management, see the broker [README](../../../kailasa/pcssclubs-auth/README.md) and [operations guide](../../../kailasa/pcssclubs-auth/docs/OPERATIONS.md). For the portal's separate client setup, see its [central login guide](../../../aarti/pcss-clubs/docs/central-login-setup.md).
