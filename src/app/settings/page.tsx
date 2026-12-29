import { updateUser } from "@/actions"
import { Metadata } from "next"
import { redirect } from "next/navigation"
import EditProfile from "./edit-profile"
import { getUser } from "@/db/queries/user"

export const metadata: Metadata = {
  title: "Settings – Savory",
}

export default async function SettingsPage() {
  const user = await getUser()
  if (!user) {
    redirect("/landing")
  }

  return (
    <>
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      <div className="mt-6 max-w-xl rounded-2xl border p-5 sm:p-6">
        <EditProfile
          userCreatedAt={user.createdAt}
          fullName={user.fullName ?? undefined}
          email={user.email ?? undefined}
          updateUser={updateUser}
        />
      </div>
    </>
  )
}
