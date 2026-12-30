# Page editor

**Site author:** [Aarti S Ravikumar](https://ai-aarti.com)

Open `/admin/` and sign in with an approved editor account. The editor supports the eight Puck-editable pages: Home, Robot Engineering, Robotics Learning Lab, Autonomous Simulator, Team, Jams & Events, Robotics Arcade, and Sponsorship. Credits is a custom static page and is not editable in Puck.

Choose a page, edit or arrange its blocks, and publish. The editor includes shared content and layout blocks, a Team roster editor, Engineering topic blocks, and feature blocks for interactive React experiences. The interactive feature behavior is maintained in code; Puck edits the content and layout that surround those features.

## Where published content is stored

- **Local development:** publishing writes the page JSON to `templates/<page>.json`. Review and commit the file normally.
- **Vercel:** configure `GITHUB_CONTENT_TOKEN` and `GITHUB_CONTENT_REPO` as server-side environment variables. The token must be able to read and update files in the repository. Optionally set `GITHUB_CONTENT_BRANCH`; it defaults to `main`. Publishing commits the edited JSON template to that branch.

When the GitHub content settings are present, the editor API reads page JSON from the configured repository and branch. A save on Vercel fails explicitly if the required publishing settings are missing or GitHub rejects the update. Keep the token out of `VITE_` variables and source control.

The editor and publishing API enforce the verified-email allowlist on the server. Team access alone does not grant publishing access. Configure OIDC and editor addresses in `OIDC_ALLOWED_EMAILS` as described in [Authentication](OIDC_AUTH.md). Configure production settings in the hosting provider, not in a local environment file.

For editable block guidance, see the [page content guide](page-content-guide.md). To add reusable blocks or plugins, see [Editor architecture](EDITOR_ARCHITECTURE.md).
