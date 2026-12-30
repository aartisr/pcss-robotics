[[Home]] · [[Local Development]] · [[Architecture]] · [[Page Editor]] · [[Deployment]] · [[Search and Indexing]] · [[Arcade]]

# Authentication and editor access

The application uses OpenID Connect. Shared PCSS Clubs single sign-on uses the central broker as the issuer and the Robotics app as its own client. The app creates its own local session and applies its own Team and editor policies.

## Who can do what?

| Visitor | Team content | Puck editing/publishing |
| --- | --- | --- |
| Signed out | Not permitted | Not permitted |
| Authenticated, verified school-domain member | Permitted by app policy | Not automatically permitted |
| Verified address listed in `OIDC_ALLOWED_EMAILS` | Permitted | Permitted |

The editor allowlist is checked server-side. Do not treat a visible editor button or a client-side role as an authorization control.

## Configuration overview

For broker mode, the Robotics server needs:

- `OIDC_IDENTITY_SOURCE=broker`
- Broker issuer, client ID, and client secret
- Exact app origin and callback registration
- A unique 32-byte base64url `OIDC_SESSION_SECRET`
- `OIDC_REQUIRED_EMAIL_DOMAIN`
- `OIDC_ALLOWED_EMAILS` for editors

The broker callback must match `<app-origin>/api/auth/callback`. Use distinct clients and secrets for local and production environments. Keep client secrets, session secrets, and GitHub publish tokens server-side; never put them in `VITE_` variables.

## Session behavior

Robotics' encrypted, HttpOnly local session lasts eight hours; the temporary authentication flow cookie lasts five minutes. In broker mode, a silent `prompt=none` check may reuse an existing broker session. If the broker has no session, public pages remain available while protected operations continue to require server authorization.

Signing out of Robotics clears the Robotics session only. It does not sign out the shared broker or other club-site sessions.

## Local and production setup

- For local testing, run the broker locally, register a local Robotics client/callback, configure local server-side environment values, and use the same browser session for both apps.
- In production, register the actual deployed origin with the broker and set all app values in the hosting provider's server-side environment.
- Check `/api/auth/session` on the intended host to see whether the app is configured and whether that browser has a local session.

Use the full, source-verified [OIDC authentication guide](https://github.com/aartisr/pcss-robotics/blob/main/docs/OIDC_AUTH.md) for exact variables, configuration constraints, and troubleshooting. Use [[Page Editor]] for publishing permissions and GitHub token requirements.

**Back links:** [[Home]] · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository README](https://github.com/aartisr/pcss-robotics/blob/main/README.md) · [Primary website](https://www.pcssiirobotics.org/)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
