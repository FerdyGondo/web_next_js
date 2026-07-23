"use client"

import { useTranslations } from "next-intl"
import { LOCALES } from "@/app/conf/config"

export default function WhitelabelMeta({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  const t = useTranslations("meta")
  return (
    <>
      <meta httpEquiv="Content-Language" content={locale} />
      <title>
        {whitelabel?.seo?.title ||
          t.rich("whiteLabelTitle", { sitename: whitelabel?.site?.name })}
      </title>
      <meta
        name="Description"
        content={whitelabel?.seo?.description || t("whiteLabelDescription")}
      />
      <meta
        name="Keywords"
        content={whitelabel?.seo?.keywords || t("whiteLabelKeywords")}
      />
      <meta name="format-detection" content="telephone=no" />

      {/* http://redmine.vc/issues/16408 */}
      <meta
        property="og:title"
        content={
          whitelabel?.seo?.title ||
          t.rich("whiteLabelTitle", { sitename: whitelabel?.site?.name })
        }
      />
      <meta
        property="og:description"
        content={whitelabel?.seo?.description || t("whiteLabelDescription")}
      />
      <meta
        property="og:url"
        content={`https://${whitelabel?.site?.hostname}`}
      />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={whitelabel?.images?.header_image} />
      <meta
        property="og:image:alt"
        content={
          whitelabel?.seo?.title ||
          t.rich("whiteLabelTitle", { sitename: whitelabel?.site?.name })
        }
      />

      <meta name="twitter:card" content="summary_large_image" />
      <meta
        name="twitter:title"
        content={
          whitelabel?.seo?.title ||
          t.rich("whiteLabelTitle", { sitename: whitelabel?.site?.name })
        }
      />
      <meta
        name="twitter:description"
        content={whitelabel?.seo?.description || t("whiteLabelDescription")}
      />
      <meta name="twitter:image" content={whitelabel?.images?.header_image} />
      {/* http://redmine.vc/issues/16408 */}

      <link rel="canonical" href={`https://www.dxlive.com`} />
      {LOCALES.map((locale, index) => (
        <link
          key={index}
          rel="alternate"
          href={`https://${whitelabel?.site?.hostname}/${locale}`}
          hrefLang={locale}
        />
      ))}
      <link
        rel="alternate"
        href={`https://${whitelabel?.site?.hostname}`}
        hrefLang="x-default"
      />

      {/* http://redmine.vc/issues/16466, add umami website id to the site */}
      {whitelabel?.site?.umami_website_id && (
        <script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id={whitelabel?.site?.umami_website_id}
        ></script>
      )}
    </>
  )
}
