# savory

> Webapp for Savory

Check out the [homepage][0] for more information!

[0]: https://getsavory.co/

## Development

```
npm run dev
```

### Component explorer

Run `npm run next` and open http://localhost:3000/components to work on components without the rest of the app. It doesn't need a database or an account.

### Test data

`npm run db:seed` creates the tables in an empty local database and adds a test user with bookmarks. `npm run -s test:login` prints a session cookie for that user.

### Claude Code cloud sessions

`.claude/hooks/cloud-session-start.sh` prepares each session. It runs as a startup hook, but sessions in a Claude project don't run hooks of the repository, so Claude runs it there as `AGENTS.md` says. The cloud environment itself needs two settings (for a project, select the environment in Project settings > Environment):

1. Network access: Limited, with package managers allowed and `binaries.cockroachdb.com` as an additional domain.
2. This setup script, which installs CockroachDB:

   ```bash
   curl -fsSL https://binaries.cockroachdb.com/cockroach-v23.2.4.linux-amd64.tgz | tar -xz -C /tmp && install /tmp/cockroach-v23.2.4.linux-amd64/cockroach /usr/local/bin/cockroach
   ```

It needs no secrets. Never add production credentials to it.

### Linting

Install [pre-commit](https://pre-commit.com/).

```bash
brew install pre-commit
```

Run `pre-commit install` to set up the git hook scripts so that `pre-commit` can run automatically on `git commit`.
