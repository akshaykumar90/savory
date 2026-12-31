#!/bin/bash
# Prepares a Claude Code cloud session: installs dependencies, then starts and seeds
# the database. Does nothing on a local machine. What this prints is added to Claude's
# context, so detailed output goes to the log.
#
# Sessions in a Claude project don't run hooks of the repository. There, Claude runs
# this script itself, without the variables that hooks get.

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "$(dirname "${BASH_SOURCE[0]}")/../.." || exit 1

state_dir="$HOME/.savory"
log="$state_dir/session-start.log"
mkdir -p "$state_dir"
: >"$log"

fail() {
  echo "Cloud setup stopped: $1 See $log."
  # Claude only sees the output of hooks that succeed.
  exit 0
}

# The VM uses Node 22 by default, the project uses 24.
node_note=""
if [ -d /opt/node24/bin ]; then
  export PATH="/opt/node24/bin:$PATH"
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    echo 'export PATH="/opt/node24/bin:$PATH"' >>"$CLAUDE_ENV_FILE"
  else
    node_note=' Start later commands with `export PATH="/opt/node24/bin:$PATH"` to use Node 24.'
  fi
fi

if [ ! -e .env.local ]; then
  cat >.env.local <<ENV
# Written by .claude/hooks/cloud-session-start.sh. The Auth0 values are placeholders:
# sign in with \`npm run test:login\`.
AUTH0_DOMAIN=auth0.example
AUTH0_CLIENT_ID=placeholder
AUTH0_CLIENT_SECRET=placeholder
AUTH0_SECRET=$(openssl rand -hex 32)
APP_BASE_URL=http://localhost:3000
VITE_APP_BASE_URL=http://localhost:3000
NEXT_PUBLIC_APP_BASE_URL=http://localhost:3000
NEXT_PUBLIC_MKT_SITE_URL=https://getsavory.co
POSTGRES_URL=postgres://root@localhost:26257/defaultdb?sslmode=disable
SAVORY_DB=$state_dir/db
ENV
fi

# npm writes this file at the end of an install.
installed=node_modules/.package-lock.json
if [ ! -e "$installed" ] || [ package-lock.json -nt "$installed" ]; then
  npm ci >>"$log" 2>&1 || fail "npm ci failed."
fi

# The setup script of the cloud environment installs CockroachDB. It needs
# binaries.cockroachdb.com as an allowed domain:
#
#   curl -fsSL https://binaries.cockroachdb.com/cockroach-v23.2.4.linux-amd64.tgz | tar -xz -C /tmp && install /tmp/cockroach-v23.2.4.linux-amd64/cockroach /usr/local/bin/cockroach
if ! command -v cockroach >/dev/null; then
  fail "dependencies are installed, but CockroachDB is not, so only /components works. The setup script of the cloud environment has to install it, see the comment in .claude/hooks/cloud-session-start.sh."
fi

# Processes don't survive when the VM is restored, so check every time.
if ! cockroach sql --insecure --host=localhost:26257 -e "SELECT 1" >>"$log" 2>&1; then
  # A session of its own keeps the database running after this hook ends.
  $(command -v setsid >/dev/null && echo "setsid --wait") \
    cockroach start-single-node --insecure --store="$state_dir/db" \
    --listen-addr=localhost:26257 --http-addr=localhost:26256 \
    --background </dev/null >>"$log" 2>&1 || fail "CockroachDB did not start."
fi

npm run db:seed >>"$log" 2>&1 || fail "seeding the database failed."

echo "Cloud setup is done: dependencies are installed and the database is running with test data. See \"Cloud sessions\" in AGENTS.md for how to run and sign in to the app.$node_note"
