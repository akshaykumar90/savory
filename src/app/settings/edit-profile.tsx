"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { unstable_rethrow } from "next/navigation"
import { useActionState } from "react"

const mktSiteUrl = process.env.NEXT_PUBLIC_MKT_SITE_URL
const feedbackUrl = `${mktSiteUrl}/feedback`

export default function EditProfile(props: {
  userCreatedAt: Date
  fullName?: string
  email?: string
  updateUser: (prevState: null, formData: FormData) => Promise<null>
}) {
  const { userCreatedAt, fullName, email, updateUser } = props

  // Without this, a failed save would replace the whole page with an error
  const saveProfile = async (_prevState: unknown, formData: FormData) => {
    try {
      await updateUser(null, formData)
      return null
    } catch (error) {
      // Redirects are thrown too
      unstable_rethrow(error)
      return { unsavedName: String(formData.get("name")) }
    }
  }
  const [failure, formAction, isPending] = useActionState(saveProfile, null)

  return (
    <form className="space-y-5" action={formAction}>
      <div>
        <h2 className="font-medium">Account</h2>
        <p className="text-sm text-muted-foreground">
          Member since{" "}
          {/* The server may format dates in a different locale or timezone */}
          <time dateTime={userCreatedAt.toISOString()} suppressHydrationWarning>
            {userCreatedAt.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </time>
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          type="text"
          name="name"
          id="name"
          autoComplete="name"
          defaultValue={failure?.unsavedName ?? fullName}
          aria-describedby={failure ? "name-error" : undefined}
          className="h-9 pointer-coarse:h-11"
        />
        {failure && (
          <p role="alert" id="name-error" className="text-sm text-destructive">
            Couldn&apos;t save your name. Please try again.
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          type="email"
          name="email"
          id="email"
          disabled
          value={email ?? ""}
          aria-describedby="email-description"
          className="h-9 pointer-coarse:h-11"
        />
        <p className="text-sm text-muted-foreground" id="email-description">
          <a
            className="underline underline-offset-2 hover:text-foreground"
            target="_blank"
            rel="noopener"
            href={feedbackUrl}
          >
            Contact us
          </a>{" "}
          to update your email.
        </p>
      </div>
      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          className="pointer-coarse:h-11 pointer-coarse:px-4"
          disabled={isPending}
        >
          {isPending ? "Updating…" : "Update"}
        </Button>
      </div>
    </form>
  )
}
