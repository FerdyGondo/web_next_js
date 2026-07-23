import { Fragment } from "react"
import Script from "next/script"
import {
  getTrackConversionByDomain,
  type TrackConversionHeadScript,
} from "@/app/util/trackConversion"

function renderHeadScript(script: TrackConversionHeadScript) {
  if (script.type === "inline") {
    return (
      <Script id={script.id} strategy="afterInteractive">
        {script.content}
      </Script>
    )
  }

  const datasetProps = Object.fromEntries(
    Object.entries(script.dataset ?? {}).map(([key, value]) => [
      `data-${key}`,
      value,
    ]),
  )

  return (
    <Script
      id={script.id}
      src={script.src}
      strategy={script.strategy ?? "afterInteractive"}
      {...datasetProps}
    />
  )
}

export function TrackConversionHead({
  siteDomain,
}: {
  siteDomain: string | null | undefined
}) {
  const entry = getTrackConversionByDomain(siteDomain)

  if (!entry?.headScripts.length) {
    return null
  }

  return (
    <>
      {entry.headScripts.map((script) => (
        <Fragment key={script.id}>{renderHeadScript(script)}</Fragment>
      ))}
    </>
  )
}
