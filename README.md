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

### Linting

Install [pre-commit](https://pre-commit.com/).

```bash
brew install pre-commit
```

Run `pre-commit install` to set up the git hook scripts so that `pre-commit` can run automatically on `git commit`.
