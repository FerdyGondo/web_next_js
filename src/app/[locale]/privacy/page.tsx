import JA from "./ja"
import EN from "./en"
import ES from "./es"
import KO from "./ko"
import ZH_HANT from "./zh-hant"
import ZH_HANS from "./zh-hans"
import { getSiteDetail } from "@/app/lib/whitelabel"

export default async function Pricacy(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  const site = {
    name: "DXLIVE",
    hostname: "www.dxlive.com",
    whitelabel: false,
  }
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    site.name = whitelabel.site.name
    site.hostname = whitelabel.site.hostname
    site.whitelabel = true
  }

  return (
    <div className="p-5">
      {locale === "ja" ? (
        <JA site={site} />
      ) : locale === "en" ? (
        <EN site={site} />
      ) : locale === "zh-Hant" ? (
        <ZH_HANT site={site} />
      ) : locale === "zh-Hans" ? (
        <ZH_HANS site={site} />
      ) : locale === "ko" ? (
        <KO site={site} />
      ) : (
        <ES site={site} />
      )}
    </div>
  )
}
