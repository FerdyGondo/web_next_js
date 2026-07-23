"use client"

import { usePathname } from "@/app/lib/navigation"
import IndexMeta from "./index"
import HomeMeta from "./home"
import WhitelabelMeta from "./whitelabel"
import PreviewMeta from "./preview"

function getPreviewPerformerName(path: string): string | null {
  const segments = path.split("/").filter(Boolean)
  if (segments.length >= 2 && segments[0] === "preview") {
    return segments[1]
  }
  return null
}

export default function Meta({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const path = usePathname()
  const performerName = getPreviewPerformerName(path)

  return whitelabel?.site?.whitelabel ? (
    <head>
      <link
        rel="icon"
        href={whitelabel?.images?.app_icon || "/img/favicon.png"}
        sizes="any"
      />
      {performerName ? (
        <PreviewMeta
          locale={locale}
          whitelabel={whitelabel}
          performerName={performerName}
        />
      ) : (
        <WhitelabelMeta locale={locale} whitelabel={whitelabel} />
      )}
    </head>
  ) : (
    <head>
      <link rel="icon" href="/img/logo.ico" sizes="any" />
      {performerName ? (
        <PreviewMeta
          locale={locale}
          whitelabel={whitelabel}
          performerName={performerName}
        />
      ) : path === "/" ? (
        <IndexMeta locale={locale} />
      ) : (
        <HomeMeta locale={locale} />
      )}
    </head>
  )
}
