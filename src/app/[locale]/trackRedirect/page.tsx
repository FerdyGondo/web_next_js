import { Suspense } from "react"
import TrackRedirect from "@/app/components/login/trackRedirect"
import { getSiteDetail } from "@/app/lib/whitelabel"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  await props.params

  const whitelabel = await getSiteDetail()

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TrackRedirect
        isWhitelabel={!!whitelabel?.site?.whitelabel}
        siteDomain={whitelabel?.site?.cookie_domain}
      />
    </Suspense>
  )
}
