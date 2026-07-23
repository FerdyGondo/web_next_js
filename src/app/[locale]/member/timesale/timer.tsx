"use client"
/* eslint-disable @next/next/no-img-element */

import { useTranslations } from "next-intl"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { getTimesaleDiscountLabel } from "@/app/lib/timesale"
import { useTimesaleProgress } from "./useTimesaleCountdown"
import "./timer.scss"

export default function Timer({
  timesale,
}: {
  locale: string
  timesale: TimesaleType
  timesaleGoods: TimesaleGoodsType[]
}) {
  const t = useTranslations("timer")
  const { progress, timesaleEnd } = useTimesaleProgress(
    timesale?.expire_date,
    timesale?.duration,
  )
  const label = getTimesaleDiscountLabel(timesale.goods_set_id)

  const br = () => {
    return <br />
  }

  return (
    <>
      <div
        className="radial-progress"
        style={
          {
            color: "#F6F2C0",
            "--value": progress,
          } as React.CSSProperties
        }
        role="progressbar"
      >
        {timesaleEnd ? (
          <div>
            <span>{t.rich("timesaleend", { br: () => br() })}</span>
          </div>
        ) : label === "half" ? (
          <div>
            <b>{t.rich("timesale", { br: () => br() })}</b>
            <span>{t.rich("halOff", { br: () => br() })}</span>
          </div>
        ) : label === "10doller" ? (
          <div>
            <b>{t.rich("timesale", { br: () => br() })}</b>
            <span>
              $10
              <br />
              OFF
            </span>
          </div>
        ) : label === "10percent" ? (
          <div>
            <b>{t.rich("timesale", { br: () => br() })}</b>
            <span>
              10%
              <br />
              OFF
            </span>
          </div>
        ) : label === "bonus" ? (
          <div>
            <b>{t.rich("bonus", { br: () => br() })}</b>
            <span>{t.rich("bonusOffer", { br: () => br() })}</span>
          </div>
        ) : label === "20percent" ? (
          <div>
            <b>{t.rich("timesale", { br: () => br() })}</b>
            <span>
              20%
              <br />
              OFF
            </span>
          </div>
        ) : (
          <div>
            <b>{t.rich("timesale", { br: () => br() })}</b>
            <span>{t("ongoing")}</span>
          </div>
        )}
      </div>
    </>
  )
}
