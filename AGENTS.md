# Browser testing

- Use an isolated browser for this project's browser tests (for example, your agent's built-in or sandboxed browser). Never use or interact with the user's personal browser profiles or sessions. If you have no isolated browser, stop and say so rather than falling back to the user's browser.
- Start the local app with `npm run dev` when needed. Use `APP_BASE_URL` from `.env.local`.
- Use temporary test bookmarks and tags for mutations. Preserve existing data, and clean up only the test data created by the current task.

# Cloud sessions

In a Claude Code cloud session (`CLAUDE_CODE_REMOTE=true`), `.claude/hooks/cloud-session-start.sh` installs dependencies, writes `.env.local`, and starts CockroachDB with test data. It runs by itself as a startup hook, except in sessions of a Claude project. If there is no "Cloud setup is done" message in your context, run it before anything else, with a timeout of 10 minutes. It is safe to run again. Details are in `~/.savory/session-start.log`.

- Start the app with `npm run next` and open `http://localhost:3000`. Don't use `npm run dev`: Caddy isn't installed and the database is already running.
- Auth0 is not available. `npm run -s test:login` prints a session cookie (`__session=...`) for the test user, valid for an hour. Use it with `curl -b "$(npm run -s test:login)"`, or set it as a cookie for `localhost` in the browser.
- The browser of the VM (`/usr/bin/google-chrome`) counts as an isolated browser. To script it, install `playwright-core` outside the repository and launch it with that `executablePath`.
- Login, logout and signup can't be tested here. Say so if a change affects them.

# Test data

`npm run db:seed` creates the tables if there are none and adds a test user with made up bookmarks. It only runs against a local database and doesn't change other users. When the schema changes, update `src/db/schema.sql` too, because new databases are created from it.

# Component explorer

`/components` shows the app's components on their own, in different states and with made up data. It only exists in development and needs no database, Caddy or login: run `npm run next` and open `http://localhost:3000/components`. If `npm run dev` is already running, use that instead of starting a second server.

- Use it to iterate on how a component looks and behaves. Edit the real component; previews hot reload.
- Every scenario is its own page, listed in the sidebar of `/components`: `/components/preview/<component>/<scenario>`, for example `/components/preview/tags-editor/save-fails`. Optional parameters: `theme=dark`, `touch=1` (styles for touch screens, combine it with a 390px wide window), `latency=<ms>|never` and `fail=server|unauthorized`.
- Wait for `[data-preview-ready]` before taking a screenshot. By then the scenario has opened its popups and typed its text.
- After a visual change, check the scenarios of the component in light and dark, and with `touch=1` if it has touch styles.
- Scenarios are in `src/explorer/scenarios`. Add one for every new component and for every state that is new. Don't fetch data, use server actions or use extension APIs in a component that needs a scenario; pass those in as props.
- To compare a new version of a component with the current one, temporarily render both in a scenario with `Specimen`.

# Verification

- For code changes, run `npm run typecheck` and `npm run lint`, plus focused tests for the behavior you changed.
