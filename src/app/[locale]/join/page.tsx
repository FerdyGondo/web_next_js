"use server"

import Join from "./join"
import { UserType } from "@/types/user"
import { getUser } from "@/app/lib/auth"
import { redirect } from "@/app/lib/navigation"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { GUEST_PURCHASE_JA } from "@/app/conf/purchasePlan"
import { WL_GUEST_PURCHASE } from "@/app/conf/wlPurchasePlan"
import PurchaseModel from "@/app/model/purchaseModel"
import { setWlTrackingCookie } from "@/app/lib/util"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  const loginUser = (await getUser()) as UserType

  if (Object.keys(loginUser).length > 0) {
    redirect({ href: "/member/purchasePoints", locale })
  }

  let PURCHASE_LIST = GUEST_PURCHASE_JA

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    PURCHASE_LIST = WL_GUEST_PURCHASE

    // get whitelabel free join goods
    if (whitelabel?.site?.d2_site_id) {
      const goods = await new PurchaseModel().getWhitelabelJoinGoods(
        whitelabel?.site?.d2_site_id,
      )
      if (goods) {
        PURCHASE_LIST = goods
      }
    }
  }

  return (
    <Join
      locale={locale}
      PURCHASE_LIST={PURCHASE_LIST}
      whitelabel={whitelabel?.site?.whitelabel}
      setWlTrackingCookie={setWlTrackingCookie}
    />
  )
}
