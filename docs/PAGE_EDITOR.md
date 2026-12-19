# Page editor

Open `/admin/` and sign in through PCSS Clubs Auth with an approved editor account. Choose one of the eight pages, add or reorder blocks, edit their fields, and press **Publish**. Use **Exit editor** in the header to return to the page you were editing in the same tab. If you have unpublished changes, the browser asks before leaving. The public page uses the same Puck configuration and JSON data as the preview.

Templates live in [`templates/`](../templates/), one JSON file per route. The editor offers blocks for hero sections, headings, text, images, card grids, callouts, two-column layouts, and the site's interactive features. The team page has a dedicated **Team roster** block: select it, expand a member by name in the right panel, edit their fields, and publish. The robots page consists of a page heading, separate **Engineering question** blocks, and an inset note; all of their text and steps are editable. The simulator, arcade, and sponsor tools remain feature blocks so their behavior stays intact; their internal UI is still maintained in React.

## Configuration

Configure the broker OIDC client and add approved, verified school email addresses to `OIDC_ALLOWED_EMAILS`. This is the only setting that grants Puck editor and publishing access. School membership alone permits Team access, not publishing. Set the variable in Vercel's **Production** environment and redeploy; the local `.env.prod` file is ignored by Vercel. The signed-in email appears in the site's account menu and in `/api/auth/session`. See [central authentication](OIDC_AUTH.md) and [`.env.example`](../.env.example). `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are obsolete and are not read by the current editor.

Local development writes published pages to `templates/*.json`. Commit those changes as usual.

On Vercel, configure `GITHUB_CONTENT_TOKEN` with repository Contents read/write permission, `GITHUB_CONTENT_REPO` as `owner/repo`, and optionally `GITHUB_CONTENT_BRANCH` (defaults to `main`). Publishing commits the edited JSON template to that branch. Public pages read the latest JSON through the server API, and the commit can also trigger a normal Vercel rebuild for static discovery content. Without GitHub configuration, deployed publishing returns an error rather than pretending to save to Vercel's read-only filesystem.

For this deployment, set `GITHUB_CONTENT_REPO` to `aartisr/pcss-robotics`. Create a fine-grained GitHub personal access token for that repository with **Contents: Read and write**, then add it as `GITHUB_CONTENT_TOKEN` in Vercel Project Settings → Environment Variables for the production environment. Redeploy so the serverless function receives the new variables. Keep the token only in Vercel; do not put it in a `VITE_` variable or commit it to the repository. If your publishing branch is not `main`, set `GITHUB_CONTENT_BRANCH` to the correct branch too. The editor shows a warning at sign-in when required publishing settings are absent.

The editor uses an eight-hour, HttpOnly, SameSite, encrypted local OIDC session cookie. The broker client secret and GitHub token stay server-side. Published content is available through the public read endpoint; write requests require editor authorization.
