"use client"

import { useTranslations } from "next-intl"

export default function IndexMeta({ locale }: { locale: string }) {
  const t = useTranslations("meta")
  return (
    <>
      <meta httpEquiv="Content-Language" content={locale} />
      <title>{t("title")}</title>
      <meta name="Description" content={t("description")} />
      <meta name="Keywords" content={t("keywords")} />
      <meta name="format-detection" content="telephone=no" />

      {/* http://redmine.vc/issues/16408 */}
      <meta property="og:title" content={t("title")} />
      <meta property="og:description" content={t("description")} />
      <meta property="og:url" content={`https://mobile.dxlive.com/${locale}`} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="/img/dx-ogp.png" />
      <meta property="og:image:alt" content={t("title")} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={t("title")} />
      <meta name="twitter:description" content={t("description")} />
      <meta name="twitter:image" content="/img/dx-ogp.png" />
      {/* http://redmine.vc/issues/16408 */}

      <link
        rel="canonical"
        href={
          locale === "ja" ? "https://www.dxlive.com/" : "https://en.dxlive.com/"
        }
      />
      <link rel="alternate" href="https://mobile.dxlive.com/" hrefLang="en" />
      <link rel="alternate" href="https://mobile.dxlive.com/ja" hrefLang="ja" />
    </>
  )
}
