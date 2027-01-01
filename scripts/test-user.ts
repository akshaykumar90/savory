// The account that `npm run db:seed` creates and `npm run test:login` signs in as.
export const testUser = {
  auth0Sub: "test|savory-seed-user",
  email: "robin@example.com",
  fullName: "Robin Example",
}

// Both scripts are for development only. Refuse to touch anything that isn't on
// this machine.
export function requireLocalUrl(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(`${name} is not set. Is it in .env.local?`)
  }
  const { hostname } = new URL(value)
  const isLocal =
    ["localhost", "127.0.0.1", "[::1]"].includes(hostname) ||
    hostname.endsWith(".test")
  if (!isLocal) {
    throw new Error(`${name} points to ${hostname}, which is not local.`)
  }
  return value
}
