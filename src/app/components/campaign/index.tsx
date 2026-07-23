"use client"

import { lazy, Suspense } from "react"
import { CAMPAIGN } from "@/app/conf/campaign"

const CurrentCampaign = lazy(
  () => import(`@/app/components/campaign/${CAMPAIGN.component}`),
)

export default function Campaign({ locale }: { locale: string }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CurrentCampaign locale={locale} />
    </Suspense>
  )
}
