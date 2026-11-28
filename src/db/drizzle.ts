import { startTimer, timed } from "@/lib/server-timing"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

const client = instrument(postgres(process.env.POSTGRES_URL!))
export const db = drizzle(client, { schema, logger: false })

export type Session = typeof db

// Records database time for request timing logs. Drizzle runs queries via
// `client.unsafe()` and transactions via `client.begin()`; queries inside a
// transaction use a separate client, so the transaction is timed as a whole.
function instrument(sql: postgres.Sql): postgres.Sql {
  const unsafe = sql.unsafe
  sql.unsafe = ((...args: Parameters<typeof unsafe>) => {
    const query = unsafe(...args)
    // postgres.js executes a query when it is first awaited, so start timing
    // then. This also skips `unsafe()` fragments that are never executed.
    const then = query.then
    let stop: (() => void) | undefined
    query.then = function (onFulfilled, onRejected) {
      if (!stop) {
        stop = startTimer("db")
        then.call(query, stop, stop)
      }
      return then.call(query, onFulfilled, onRejected)
    } as typeof then
    return query
  }) as typeof unsafe

  const begin = sql.begin
  sql.begin = ((...args: Parameters<typeof begin>) =>
    timed("db", () => begin(...args))) as typeof begin

  return sql
}
