import { ClientPreview } from "@/explorer/client-only"
import { previewScript } from "@/explorer/preview-script"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Preview – Savory",
}

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ component: string; scenario: string }>
}) {
  const { component, scenario } = await params
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: previewScript }} />
      <ClientPreview componentId={component} scenarioId={scenario} />
    </>
  )
}
