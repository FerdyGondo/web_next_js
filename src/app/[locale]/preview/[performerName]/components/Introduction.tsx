import type { useTranslations } from "next-intl"
import { memo } from "react"

export default memo(function Introduction({
  introHtml,
  t,
}: {
  introHtml: string
  t: ReturnType<typeof useTranslations>
}) {
  return (
    <section className="self-introduction-sec">
      <h2>{t("introduction")}</h2>
      <div
        className="inside-box"
        dangerouslySetInnerHTML={{ __html: introHtml }}
      />
    </section>
  )
})
