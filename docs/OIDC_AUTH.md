# Authentication

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

The site uses OpenID Connect (OIDC). For shared PCSS Clubs sign-in, configure the central authentication broker as the issuer and set `OIDC_IDENTITY_SOURCE=broker`. The application also supports direct OIDC providers; this guide covers broker mode.

## Access rules

- A verified account in the configured school email domain can access Team content.
- Page editing and publishing require a verified email that exactly matches an entry in `OIDC_ALLOWED_EMAILS` (case-insensitive).
- Editor permissions are checked by the server, not just by the browser UI.
- Signing out of Robotics clears the Robotics session only; it does not sign out of the shared broker or other club sites.

## Configure a broker client

Register a separate broker client for each app environment. The redirect URI must exactly match:

```text
<OIDC_APP_ORIGIN>/api/auth/callback
```

Set the following server-side environment variables for the Robotics app:

| Variable | Purpose |
| --- | --- |
| `OIDC_IDENTITY_SOURCE` | Set to `broker` for shared broker sign-in. |
| `OIDC_ISSUER` | The broker's exact HTTPS issuer URL. HTTP is accepted only for a local broker on `localhost` or `127.0.0.1`. |
| `OIDC_CLIENT_ID` | Client ID registered with the broker. |
| `OIDC_CLIENT_SECRET` | Secret for that client. Keep it server-side. |
| `OIDC_CLIENT_AUTH_METHOD` | Broker mode requires `post` (`client_secret_post`); this is also the default. |
| `OIDC_APP_ORIGIN` | Exact public origin of this app, with no path. Local HTTP is allowed on `localhost` or `127.0.0.1`. |
| `OIDC_SESSION_SECRET` | 32 random bytes encoded as base64url, unique to this app environment. |
| `OIDC_REQUIRED_EMAIL_DOMAIN` | Required verified school email domain, for example `pioneercss.org`. |
| `OIDC_ALLOWED_EMAILS` | Comma-separated verified email addresses allowed to edit and publish. |

Generate a session secret with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Do not use a `VITE_` prefix for secrets; those values are exposed in browser code. Configure production values in the hosting provider's server-side environment. Restart the local server after changing local environment variables.

## Local development

Run the app with `npm run dev`. To test authentication, run the broker locally and register a broker client whose redirect URI matches the local app origin, typically `http://localhost:3010/api/auth/callback`. Configure the app's local environment with that broker's issuer, client credentials, a fresh session secret, and the required school email domain.

Check `http://localhost:3010/api/auth/session` to see whether the app is configured and whether the current browser has an authenticated session. Add a verified editor address to `OIDC_ALLOWED_EMAILS` when testing the page editor. The broker and app must use the same browser session for shared sign-in.

## Production setup

Set the environment variables above in the hosting provider. Confirm the app's actual production origin before registering the callback with the broker; do not copy a local client or secret into production. After deployment, open `<production-origin>/api/auth/session`. A configured, signed-out session should report `configured: true` and `authenticated: false`.

The page editor's deployed publishing also needs `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO`; see the [page editor guide](PAGE_EDITOR.md). Keep both values server-side.

## Session and sign-in behavior

The app creates an encrypted, HttpOnly session cookie that expires after eight hours. The temporary OIDC flow cookie expires after five minutes. The authorization-code flow uses PKCE, state, and nonce validation.

In broker mode, the app can make a silent `prompt=none` check when a broker session may already exist. If there is no broker session, the visitor remains signed out and public pages remain available. Team and editor access still require server-side authorization. **Use another account** starts an explicit broker login. Robotics sign-out clears only its own session.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `configured: false` from `/api/auth/session` | Required OIDC server settings are missing. Invalid settings return HTTP 503. |
| `configured: true`, but sign-in fails | Check broker discovery, client credentials, the exact callback URI, and the app origin. |
| Team access is denied | Confirm the identity has a verified email in `OIDC_REQUIRED_EMAIL_DOMAIN`. |
| The account can access Team but cannot edit | Add its verified email to `OIDC_ALLOWED_EMAILS`. |
| A deployed save fails | Configure `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO` as described in the [page editor guide](PAGE_EDITOR.md). |

When sign-in returns to the site with `auth=unavailable`, the `reason` parameter identifies the stage (`config`, `discovery`, `authorization`, `callback_state`, `callback_error`, `token_exchange`, or `email_policy`). Do not share client secrets or session cookies when reporting an issue.
