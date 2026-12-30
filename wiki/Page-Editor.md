[[Home]] · [[Local Development]] · [[Architecture]] · [[Authentication]] · [[Deployment]] · [[Search and Indexing]] · [[Arcade]]

# Page editor

The Puck editor at `/admin/` is for approved editors to update supported page content and layout. Its write API independently verifies editor authorization; being able to open the app or access Team content does not grant publishing access.

## Editable pages

The editor currently offers eight pages:

- Home
- Robot Engineering
- Robotics Learning Lab
- Autonomous Simulator
- Team
- Jams & Events
- Robotics Arcade
- Sponsorship

Credits is a static custom page and is not editable in Puck.

## Editing workflow

1. Sign in using an address approved for the editor.
2. Choose a page and review the current published blocks.
3. Edit text, images, cards, and layout; use the Team roster and Engineering topic blocks where relevant.
4. Preview carefully, check links and dates, and publish.
5. Confirm the saved page in its normal public route.

Puck controls content and arrangement. Interactive feature blocks render React experiences whose internal behavior remains in source code.

## Save behavior

| Environment | Where the page JSON goes |
| --- | --- |
| Local development | `templates/<page>.json` in the working tree. Review and commit the file. |
| Vercel | GitHub Contents API commits the JSON file to the configured repository and branch. |

For deployed publishing, configure server-side `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO`. Optionally set `GITHUB_CONTENT_BRANCH`; it defaults to `main`. The token needs permission to read and update repository content. Never expose it with a `VITE_` prefix or commit it.

When GitHub content settings are present, the editor API reads page JSON from that configured branch. Static discovery HTML is generated at build time, so an updated template may need a normal Vercel deployment to refresh its discovery page.

## Access and detailed help

Editor permission requires a verified email that matches an entry in `OIDC_ALLOWED_EMAILS`. Configure OIDC and the allowlist on the server; see [[Authentication]] and the detailed [repository page editor guide](https://github.com/aartisr/pcss-robotics/blob/main/docs/PAGE_EDITOR.md).

Related references:

- [Page content guide](https://github.com/aartisr/pcss-robotics/blob/main/docs/page-content-guide.md)
- [Editor architecture and plugin extension](https://github.com/aartisr/pcss-robotics/blob/main/docs/EDITOR_ARCHITECTURE.md)
- [[Architecture]] for route registration and server allowlists
- [[Deployment]] for Vercel and GitHub Pages publishing

**Back links:** [[Home]] · [GitHub Pages guide](https://aartisr.github.io/pcss-robotics/) · [Repository README](https://github.com/aartisr/pcss-robotics/blob/main/README.md) · [Primary website](https://www.pcssiirobotics.org/)

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)
