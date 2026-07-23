import "@/app/assets/css/normalize.css"
import "./tailwind.css"
import "/public/fontawesome-pro-6.0.0-web/css/all.css"
import "@/app/assets/scss/main.scss"
import type { Viewport } from "next"
import { headers } from "next/headers"
import { NextIntlClientProvider, hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"
import { routing } from "@/app/conf/routing"
import Meta from "@/app/components/meta/meta"
import Header from "@/app/components/header/header.server"
import Footer from "@/app/components/footer/footer.server"
import { GoogleTagHead, GoogleTagBody } from "@/app/components/googletag"
import { TrackConversionHead } from "@/app/components/trackConversionHead"
import { Providers } from "@/app/providers/providers"
import { TIMEZONE, LOCALES, NO_HEADER, NO_FOOTER } from "@/app/conf/config"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { SITE_THEME } from "@/app/conf/siteDetail"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1.0,
  viewportFit: "cover",
  userScalable: false,
}

// Static rendering only (i.e. generateStaticParams)
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function LocaleLayout(props: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  const { children } = props

  // get locale message file, ja, en
  //if (!LOCALES.includes(locale)) {
  //  notFound()
  //}

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = (await import(`../../messages/${locale}.json`)).default

  // get path from header, decide if show header or footer
  const headerList = await headers()
  const path = headerList.get("x-pathname") || ""

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  console.log("layout->whitelabel")
  console.log(whitelabel)
  const theme = process.env.WHITELABEL_THEME
    ? process.env.WHITELABEL_THEME
    : SITE_THEME.includes(whitelabel?.branding?.theme)
      ? whitelabel?.branding?.theme
      : "navy"

  setRequestLocale(locale)

  return (
    <html lang={locale} data-theme={theme}>
      <NextIntlClientProvider
        timeZone={TIMEZONE}
        locale={locale}
        messages={messages}
      >
        <Meta locale={locale} whitelabel={whitelabel} />
        <GoogleTagHead whitelabel={whitelabel} />
        {whitelabel?.site?.whitelabel && (
          <TrackConversionHead siteDomain={whitelabel?.site?.cookie_domain} />
        )}
        <body>
          {whitelabel?.branding?.custom_primary_color && (
            <style>
              {`
            :root{
              --primary-color: ${process.env.WHITELABEL_THEME ? null : whitelabel?.branding?.primary_color || null};
            }
          `}
            </style>
          )}
          <GoogleTagBody whitelabel={whitelabel} />

          <Providers locale={locale} whitelabel={whitelabel}>
            {NO_HEADER.includes(path) ? null : (
              <Header locale={locale} whitelabel={whitelabel} />
            )}
            {children}
            {NO_FOOTER.includes(path) ? null : (
              <Footer locale={locale} whitelabel={whitelabel} />
            )}
          </Providers>
        </body>
      </NextIntlClientProvider>
    </html>
  )
}
