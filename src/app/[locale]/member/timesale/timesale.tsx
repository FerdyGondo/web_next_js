"use client"

import { useSearchParams } from "next/navigation"
import Countdown from "./countdown"
import CountdownDxPlus from "./countdownDxPlus"
import Timer from "./timer"
import { UserType } from "@/types/user"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { isDxPlusTimesale } from "@/app/lib/timesale"
import "./time-sale.scss"

export type TimesaleView = "countdown" | "timer"

export default function Timesale({
  locale,
  loginUser,
  timesale,
  timesaleGoods,
  purchasePoint,
  isDxPlusActive,
  view,
}: {
  locale: string
  loginUser: UserType
  timesale: TimesaleType
  timesaleGoods: TimesaleGoodsType[]
  purchasePoint: Function
  isDxPlusActive: boolean
  view?: TimesaleView
}) {
  const searchParams = useSearchParams()
  const path = view || searchParams?.get("popup")

  const isDxPlusCampaign = isDxPlusTimesale(timesale?.goods_set_id)

  return path === "countdown" ? (
    isDxPlusCampaign ? (
      <CountdownDxPlus
        locale={locale}
        loginUser={loginUser}
        timesale={timesale}
        timesaleGoods={timesaleGoods}
        purchasePoint={purchasePoint}
        isDxPlusActive={isDxPlusActive}
      />
    ) : (
      <Countdown
        locale={locale}
        loginUser={loginUser}
        timesale={timesale}
        timesaleGoods={timesaleGoods}
        purchasePoint={purchasePoint}
      />
    )
  ) : (
    <Timer locale={locale} timesale={timesale} timesaleGoods={timesaleGoods} />
  )
}
