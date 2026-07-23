"use client"

import { memo } from "react"
import type { useTranslations } from "next-intl"
import { GetUserDataResult } from "@/app/model/fanblebeeModel"

type FanblebeeButtonProps = {
  locale: string
  t: ReturnType<typeof useTranslations>
  fanblebeeInfo: (GetUserDataResult & { is_subscribed?: boolean }) | null
  onFanblebee: () => void
}

export default memo(function FanblebeeButton({
  locale,
  t,
  fanblebeeInfo,
  onFanblebee,
}: FanblebeeButtonProps) {
  // viewer has been subscribed to PPF's fanblebee account
  if (fanblebeeInfo && fanblebeeInfo?.is_subscribed) {
    return (
      <button
        className="tool-item"
        onClick={(event) => {
          event.preventDefault()
          onFanblebee()
        }}
      >
        <i className="dicon icon-fbb"></i>
        <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
          {t("fanblebee")}
        </span>
      </button>
    )
  }

  // viewer has NOT been subscribed to PPF's fanblebee account
  if (fanblebeeInfo && fanblebeeInfo?.has_subscription) {
    return (
      <button
        className="tool-item"
        onClick={(event) => {
          event.preventDefault()
          onFanblebee()
        }}
      >
        <i className="dicon icon-fbb-gs"></i>
        <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
          {t("fanblebee")}
        </span>
      </button>
    )
  }

  // default fanblebee button
  return (
    <button className="tool-item inactive">
      <i className="dicon icon-fbb-gs"></i>
      <span className={`btn-label ${locale === "ja" ? "tight-space" : ""}`}>
        {t("fanblebee")}
      </span>
    </button>
  )
})
