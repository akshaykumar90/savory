# Browser testing

- Use an isolated browser for this project's browser tests (for example, your agent's built-in or sandboxed browser). Never use or interact with the user's personal browser profiles or sessions. If you have no isolated browser, stop and say so rather than falling back to the user's browser.
- Start the local app with `npm run dev` when needed. Use `APP_BASE_URL` from `.env.local`.
- Use temporary test bookmarks and tags for mutations. Preserve existing data, and clean up only the test data created by the current task.

# Verification

- For code changes, run `npm run typecheck` and `npm run lint`, plus focused tests for the behavior you changed.
