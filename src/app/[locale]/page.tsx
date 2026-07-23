import { getSiteDetail } from "@/app/lib/whitelabel"
import Index from "./index"
import WhitelabelIndex from "./whitelabelIndex"
import { setWlTrackingCookie } from "@/app/lib/util"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()

  return whitelabel?.site?.whitelabel ? (
    <WhitelabelIndex
      locale={locale}
      whitelabel={whitelabel}
      setWlTrackingCookie={setWlTrackingCookie}
    />
  ) : (
    <Index locale={locale} />
  )
}
