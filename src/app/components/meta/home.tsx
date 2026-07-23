"use client"

import { useTranslations } from "next-intl"

export default function HomeMeta({ locale }: { locale: string }) {
  const t = useTranslations("meta")
  return (
    <>
      <meta httpEquiv="Content-Language" content={locale} />
      <title>{t("homeTitle")}</title>
      <meta name="Description" content={t("homeDescription")} />
      <meta name="Keywords" content={t("homeKeywords")} />
      <meta name="format-detection" content="telephone=no" />

      {/* http://redmine.vc/issues/16408 */}
      <meta property="og:title" content={t("homeTitle")} />
      <meta property="og:description" content={t("homeDescription")} />
      <meta
        property="og:url"
        content={`https://mobile.dxlive.com/${locale}/home`}
      />
      <meta property="og:type" content="website" />
      <meta property="og:image" content="/img/dx-ogp.png" />
      <meta property="og:image:alt" content={t("homeTitle")} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={t("homeTitle")} />
      <meta name="twitter:description" content={t("homeDescription")} />
      <meta name="twitter:image" content="/img/dx-ogp.png" />
      {/* http://redmine.vc/issues/16408 */}

      <link
        rel="canonical"
        href={
          locale === "ja" ? "https://www.dxlive.com/" : "https://en.dxlive.com/"
        }
      />
      <link
        rel="alternate"
        href="https://mobile.dxlive.com/home"
        hrefLang="en"
      />
      <link
        rel="alternate"
        href="https://mobile.dxlive.com/ja/home"
        hrefLang="ja"
      />
    </>
  )
}
