# Browser testing

- Use an isolated browser for this project's browser tests (for example, your agent's built-in or sandboxed browser). Never use or interact with the user's personal browser profiles or sessions. If you have no isolated browser, stop and say so rather than falling back to the user's browser.
- Use the test environment configured in `.env.local`. The test account credentials are `USERNAME` and `PASSWORD`. Supply them to the browser without echoing them in output or chat, copying them into source files, or committing them.
- Start the local app with `npm run dev` when needed. Use `APP_BASE_URL` from `.env.local` (e.g. `https://app.savory.test:8080`; `.env.local` is authoritative) and its normal Auth0 login flow with the test credentials. This flow works in an isolated browser with no extra setup.
- Use temporary test bookmarks and tags for mutations. Preserve existing data, and clean up only the test data created by the current task.

# Verification

- For code changes, run `npm run typecheck` and `npm run lint`, plus focused tests for the behavior you changed.
