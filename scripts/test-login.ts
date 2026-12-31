// Prints a session cookie for the test user, to use the app without Auth0. It's
// signed with the AUTH0_SECRET in .env.local and is valid for an hour.
import { generateSessionCookie } from "@auth0/nextjs-auth0/testing"
import { requireLocalUrl, testUser } from "./test-user.ts"

async function main() {
  requireLocalUrl("APP_BASE_URL")

  const secret = process.env.AUTH0_SECRET
  if (!secret) {
    throw new Error("AUTH0_SECRET is not set. Is it in .env.local?")
  }

  const value = await generateSessionCookie(
    {
      user: {
        sub: testUser.auth0Sub,
        name: testUser.fullName,
        email: testUser.email,
        email_verified: true,
      },
      // The app only reads the user, never the tokens.
      tokenSet: { accessToken: "test", expiresAt: 0 },
    },
    { secret },
  )

  console.log(`__session=${value}`)
}

void main()
