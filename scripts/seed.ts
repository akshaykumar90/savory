// Prepares a local database for development: creates the tables if there are none,
// then adds a test user with made up bookmarks. Running it again changes nothing.
//
// Node runs this file directly, without a bundler. So everything it imports, including
// bookmark.ts, needs relative imports with file extensions and `import type` for types.
import {
  createBookmark,
  createBookmarkWithoutTags,
} from "../src/db/queries/bookmark.ts"
import type { Session } from "../src/db/drizzle.ts"
import * as schema from "../src/db/schema.ts"
import { eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/postgres-js"
import { readFile } from "node:fs/promises"
import postgres from "postgres"
import { seedBookmarks } from "./seed-data.ts"
import { requireLocalUrl, testUser } from "./test-user.ts"

const TABLES = ["user", "bookmark", "user_tag", "bookmark_tags"]

async function createTables(client: postgres.Sql) {
  const existing = await client`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN ${client(TABLES)}
  `
  if (existing.length === TABLES.length) {
    return
  }
  if (existing.length > 0) {
    throw new Error(
      "Only some of the tables exist. Start from an empty database.",
    )
  }

  const file = await readFile(
    new URL("../src/db/schema.sql", import.meta.url),
    "utf8",
  )
  // CockroachDB can't validate a constraint in the transaction that adds it, so run
  // the statements one by one.
  for (const statement of file.split(/;\s*$/m)) {
    if (statement.trim()) {
      await client.unsafe(statement)
    }
  }
  console.log("Created the tables.")
}

async function seedTestUser(client: postgres.Sql) {
  const db = drizzle(client, { schema })
  // One transaction, so that an interrupted run doesn't leave a user with only some
  // of the bookmarks.
  await db.transaction(async (tx) => {
    const existing = await tx
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.auth0Sub, testUser.auth0Sub))
    if (existing.length > 0) {
      console.log("The test user already exists.")
      return
    }

    const userId = crypto.randomUUID()
    await tx
      .insert(schema.users)
      .values({ id: userId, isEmailVerified: true, ...testUser })

    const session = tx as unknown as Session
    for (const { title, url, tags, dateAdded } of seedBookmarks) {
      if (tags.length > 0) {
        await createBookmark(session, userId, { title, url, tags, dateAdded })
      } else {
        await createBookmarkWithoutTags(session, userId, title, url, dateAdded)
      }
    }
    console.log(`Added a test user with ${seedBookmarks.length} bookmarks.`)
  })
}

async function main() {
  const client = postgres(requireLocalUrl("POSTGRES_URL"), { max: 1 })
  try {
    await createTables(client)
    await seedTestUser(client)
  } finally {
    await client.end()
  }
}

void main()
