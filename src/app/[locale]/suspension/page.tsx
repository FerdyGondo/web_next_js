import { Suspense } from "react"
import { getSiteDetail } from "@/app/lib/whitelabel"
import Suspension from "./suspension"

export default async function page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()

  return (
    <Suspense>
      <Suspension whitelabel={whitelabel?.site?.whitelabel} locale={locale} />
    </Suspense>
  )
}
