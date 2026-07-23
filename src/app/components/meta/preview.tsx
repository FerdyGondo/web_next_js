"use client"

import { useTranslations } from "next-intl"
import { LOCALES } from "@/app/conf/config"

const imageBase = process.env.NEXT_PUBLIC_IMAGE_URL ?? ""

export default function PreviewMeta({
  locale,
  whitelabel,
  performerName,
}: {
  locale: string
  whitelabel: any
  performerName: string
}) {
  const t = useTranslations("meta")
  const ogImage = `${imageBase}/WebArchive/${performerName}/live/LinkedImage.jpg`
  const preloadImage = `${imageBase}/WebArchive/${performerName}/flash/LinkedImage.jpg`

  const isWhitelabel = whitelabel?.site?.whitelabel
  const title =
    (isWhitelabel && whitelabel?.seo?.title) ||
    t("previewTitle", { username: performerName })
  const description =
    (isWhitelabel && whitelabel?.seo?.description) ||
    t("previewDescription", { username: performerName })
  const keywords =
    (isWhitelabel && whitelabel?.seo?.keywords) ||
    t("previewKeywords", { username: performerName })

  return (
    <>
      <meta httpEquiv="Content-Language" content={locale} />
      <title>{title}</title>
      <meta name="Description" content={description} />
      <meta name="Keywords" content={keywords} />
      <meta name="format-detection" content="telephone=no" />

      {/* http://redmine.vc/issues/16408 */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta
        property="og:url"
        content={
          isWhitelabel
            ? `https://${whitelabel?.site?.hostname}/${locale}/preview/${performerName}`
            : `https://mobile.dxlive.com/${locale}/preview/${performerName}`
        }
      />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={title} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      {/* http://redmine.vc/issues/16408 */}

      {isWhitelabel ? (
        <>
          <link
            rel="icon"
            href={whitelabel?.images?.app_icon || "/img/favicon.png"}
            type="image/png"
          />
          <link
            rel="apple-touch-icon"
            href={whitelabel?.images?.app_icon || "/img/favicon.png"}
            type="image/png"
          />
          {LOCALES.map((loc, index) => (
            <link
              key={index}
              rel="alternate"
              href={`https://${whitelabel?.site?.hostname}/${loc}/preview/${performerName}`}
              hrefLang={loc}
            />
          ))}
          <link
            rel="alternate"
            href={`https://${whitelabel?.site?.hostname}/preview/${performerName}`}
            hrefLang="x-default"
          />
        </>
      ) : (
        <>
          <link rel="icon" href="/img/logo.ico" sizes="any" />
          <link rel="apple-touch-icon" href="/img/logo.ico" sizes="any" />
          <link
            rel="canonical"
            href={`https://${
              locale === "ja" ? "www" : "en"
            }.dxlive.com/preview/${performerName}`}
          />
          <link
            rel="alternate"
            href={`https://mobile.dxlive.com/en/preview/${performerName}`}
            hrefLang="en"
          />
          <link
            rel="alternate"
            href={`https://mobile.dxlive.com/ja/preview/${performerName}`}
            hrefLang="ja"
          />
        </>
      )}

      <link rel="preload" href={preloadImage} as="image" />
    </>
  )
}
