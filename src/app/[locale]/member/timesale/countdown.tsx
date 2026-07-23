"use client"
/* eslint-disable @next/next/no-img-element */

import { useTranslations } from "next-intl"
import { UserType } from "@/types/user"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { getTimesaleDiscountLabel, isBonusTimesale } from "@/app/lib/timesale"
import { useTimesaleCountdown } from "./useTimesaleCountdown"
import { useTimesalePurchase } from "./useTimesalePurchase"
import "./time-sale.scss"

export default function Countdown({
  locale,
  loginUser,
  timesale,
  timesaleGoods,
  purchasePoint,
}: {
  locale: string
  loginUser: UserType
  timesale: TimesaleType
  timesaleGoods: TimesaleGoodsType[]
  purchasePoint: Function
}) {
  const t = useTranslations("timesale")
  const { hour, min, sec, timesaleEnd } = useTimesaleCountdown(
    timesale?.expire_date,
  )
  const { confirmPurchasePoint, purchaseModal } = useTimesalePurchase({
    locale,
    purchasePoint: purchasePoint as (
      point: number,
      fourDigits?: number,
      expDate?: string,
    ) => Promise<number>,
    timesaleEnd,
  })
  const label = getTimesaleDiscountLabel(timesale.goods_set_id)
  const isBonusCampaign = isBonusTimesale(timesale.goods_set_id)

  const br = () => <br />
  const linkCard = (chunks: string) => (
    <a
      href={`${process.env.NEXT_PUBLIC_D2P_URL}/account/card?NetiFL=1&lang=${
        locale === "ja" ? "jp" : locale
      }`}
      target="_blank"
    >
      {chunks}
    </a>
  )

  return (
    <>
      <div className="dialog time-sale-sec">
        <h1>
          <span className="frame-left"></span>
          {t("timesale")}
          <span className="frame-right"></span>
        </h1>

        <div className="vw-info-sec">
          <p>
            {t("exclusiveOffer", { user_name: loginUser.user_name as string })}
          </p>
          <p>{t("dontmiss")}</p>
          <div className="grid grid-flow-col gap-5 text-center auto-cols-max timer-sec">
            <div className="flex flex-col">
              <span className="countdown font-mono text-5xl">
                <span style={{ "--value": hour } as React.CSSProperties}></span>
              </span>
              {t("hours")}
            </div>
            <div className="flex flex-col">
              <span className="countdown font-mono text-5xl">
                <span style={{ "--value": min } as React.CSSProperties}></span>
              </span>
              {t("min")}
            </div>
            <div className="flex flex-col">
              <span className="countdown font-mono text-5xl">
                <span style={{ "--value": sec } as React.CSSProperties}></span>
              </span>
              {t("sec")}
            </div>
          </div>
        </div>

        <div className="time-sale-table-sec">
          <table>
            <thead>
              <tr>
                <th>{t("price")}</th>
                <th>{t("points")}</th>
                <th>{t("purchase")}</th>
              </tr>
            </thead>

            <tbody>
              {timesaleGoods.map((v, i) => {
                const timesalePurchase = () => {
                  confirmPurchasePoint(v.points as number, v.price as number)
                }

                return (
                  <tr key={i}>
                    <td>
                      {!isBonusCampaign ? (
                        <>
                          <del>{`${t("original")}$${v.org_price}`}</del>
                          <strong>${v.price}</strong>
                          <span>
                            <i>{t(`label_${label}`)}</i>
                          </span>
                        </>
                      ) : (
                        <strong>${v.price}</strong>
                      )}
                    </td>
                    <td>
                      {isBonusCampaign ? (
                        <>
                          <del>{`${t("original")}${v.org_points}pt`}</del>
                          <div className="point-sec">
                            <b>{v.points}</b>
                            {t("points")}
                          </div>
                          <span>
                            <i>{t(`label_${label}`)}</i>
                          </span>
                        </>
                      ) : (
                        <div className="point-sec">
                          <b>{v.points}</b>
                          {t("points")}
                        </div>
                      )}
                    </td>
                    <td>
                      {timesaleEnd || (
                        <button
                          className="btn btn-primary"
                          onClick={timesalePurchase}
                        >
                          {t("buy")}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="notice-sec">
            <p>
              {t.rich("cardInfo", {
                linktag: (chunks) => linkCard(chunks as string),
              })}
            </p>
          </div>

          {timesaleEnd && (
            <div className="overlay">
              <p className="error-box">{t.rich("timesaleend", { br })}</p>
            </div>
          )}
        </div>
      </div>
      {purchaseModal}
    </>
  )
}
