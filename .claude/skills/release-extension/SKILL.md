---
name: release-extension
description: Release a new version of the Savory Chrome extension - bump the manifest version, tag, push, check the GitHub Actions build, hand over the zip for the Chrome Web Store, and publish the GitHub release. Use when the user asks to release, ship or publish the extension, or to finish a release after the Web Store has approved it. Not for deploying the web app or for ordinary extension changes.
---

# Release the Chrome extension

Run the commands yourself. The user makes two decisions: approving the version and notes before anything is pushed, and uploading to the Chrome Web Store.

A release usually spans two conversations, because Web Store review takes time. Work out where it stands first:

```bash
git fetch origin --tags
git status -sb
grep '"version"' src/extension/manifest.json
gh release list --limit 5
```

- The newest release is a **draft**: that release is in progress. Resume at step 4 if it hasn't been uploaded, or step 5 if the user says it is live in the store.
- The manifest version has no matching tag: the bump was already made. Don't bump again; continue from tagging.
- Otherwise start at step 1.

## 1. Check that main can be released

- Be on `main`, with a clean tree, level with `origin/main`. If not, stop and tell the user; don't stash or discard anything.
- CI has passed for the current commit: `gh run list --workflow ci.yml --commit "$(git rev-parse HEAD)"`.
- The extension builds: `VITE_APP_BASE_URL=https://app.getsavory.co npm run build:ext`.

## 2. Propose the version and notes, then wait

Find what changed since the last release:

```bash
LAST=$(git describe --tags --abbrev=0 --match 'v*')
git log --oneline "$LAST"..HEAD
git diff "$LAST"..HEAD -- src/extension/manifest.json
```

The extension also bundles shared code (such as `src/components`), so don't look only at `src/extension`. Leave out changes that affect only the web app or development. If nothing users of the extension would notice has changed, say so and ask whether to release at all.

Version: minor bump for features or visible changes (`0.17.0` to `0.18.0`), patch bump for fixes only.

Notes follow the earlier releases, one plain sentence per change with its PR link:

```
## What's Changed
* Faster autocomplete when adding new tags in the extension https://github.com/akshaykumar90/savory/pull/124
```

Show the user the version and notes. Point out:

- Any change to `permissions` or `host_permissions` in the manifest. It can slow down review and make Chrome ask existing users to approve the new permissions.
- Any change that relies on new server behavior, which must be deployed before the extension goes out.

**Ask for approval to commit to main and push the tag. Don't continue without a yes.** If the user already named the version and told you to go ahead, that is the yes.

## 3. Bump, tag and push

Set the version in `src/extension/manifest.json`. It is the only file to change. Then, with the real version in place of `X.Y.Z`:

```bash
git add src/extension/manifest.json
git commit -m "Bump chrome extension version to vX.Y.Z"
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push --atomic origin main vX.Y.Z
```

Push only the new tag, not `--tags`, which would also push stray local tags and could start other releases. Never move or reuse a tag that has been pushed. If something is wrong after the push, fix it and release the next patch version.

The tag starts the "Prepare Extension Release" workflow, which builds the zip and creates a draft GitHub release. It takes about a minute. The run can take a few seconds to appear:

```bash
gh run list --workflow prepare-extension-release.yml --branch vX.Y.Z --limit 1
gh run watch RUN_ID --exit-status
```

If it fails, read `gh run view RUN_ID --log-failed` and report the cause.

## 4. Check the zip and hand it over

Save the approved notes to a file in a temporary directory, add them to the draft, and download the zip:

```bash
gh release edit vX.Y.Z --notes-file NOTES_FILE
gh release download vX.Y.Z --pattern 'vX.Y.Z.zip' --dir ~/Downloads
unzip -p ~/Downloads/vX.Y.Z.zip dist/manifest.json | grep '"version"'
unzip -p ~/Downloads/vX.Y.Z.zip dist/popup.js | grep -o 'https://app\.[a-z.]*' | sort -u
```

The version must be `X.Y.Z` and the only URL `https://app.getsavory.co`. If not, stop.

Then ask the user to upload it, giving them the full path of the zip and this link:
https://chrome.google.com/u/1/webstore/devconsole/a17291b9-a2ca-4d38-95ef-d056d0a98117

End here, and tell them to come back once the new version is live. Leave the GitHub release as a draft.

## 5. Publish the GitHub release

Only after the user says the version is live in the Chrome Web Store (submitted or in review is not live):

```bash
gh release edit vX.Y.Z --draft=false --latest
gh release view vX.Y.Z
```

Give the user the release link.
