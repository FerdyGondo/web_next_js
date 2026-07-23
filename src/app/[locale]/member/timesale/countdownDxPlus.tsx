"use client"
/* eslint-disable @next/next/no-img-element */

import { useTranslations } from "next-intl"
import { Link } from "@/app/lib/navigation"
import { UserType } from "@/types/user"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { useTimesaleCountdown } from "./useTimesaleCountdown"
import { useTimesalePurchase } from "./useTimesalePurchase"
import "./time-sale.scss"

export default function CountdownDxPlus({
  locale,
  timesale,
  timesaleGoods,
  purchasePoint,
  isDxPlusActive,
}: {
  locale: string
  loginUser: UserType
  timesale: TimesaleType
  timesaleGoods: TimesaleGoodsType[]
  purchasePoint: Function
  isDxPlusActive: boolean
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
  const v = timesaleGoods[0]
  const isButtonDisabled = !isDxPlusActive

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
      <div className="dialog time-sale-sec time-sale-sec--dxplus">
        <h1>{t("timesale")}</h1>

        <div className="vw-info-sec">
          <p>{t("precountdown")}</p>
          <div className="grid grid-flow-col gap-5 text-center auto-cols-max timer-sec">
            <div className="clock-sec flex flex-col">
              <span className="countdown text-5xl">
                <span style={{ "--value": hour } as React.CSSProperties}></span>
              </span>
              <span className="countdown-unit">{t("hours")}</span>
            </div>
            <div className="clock-sec flex flex-col">
              <span className="countdown text-5xl">
                <span style={{ "--value": min } as React.CSSProperties}></span>
              </span>
              <span className="countdown-unit">{t("min")}</span>
            </div>
            <div className="clock-sec flex flex-col">
              <span className="countdown text-5xl">
                <span style={{ "--value": sec } as React.CSSProperties}></span>
              </span>
              <span className="countdown-unit">{t("sec")}</span>
            </div>
          </div>
        </div>

        <div className="time-sale-table-sec">
          <div className="dxplus-info-sec" key="dxplus-info">
            <h2>{t.rich("dxplusInfoDescription", { br })}</h2>

            <div className="bonus-pkg-info-sec">
              <div className="point-sec">
                <span className="point-value">{v.points}</span>
                {t("points")}
              </div>
              <i className="fa-sharp fa-solid fa-right"></i>
              <div className="bonus-price-sec">
                <span className="price-value animate-glow glow-text">
                  <span className="price-unit">$</span>
                  {v.price}
                </span>
                <span className="original-price">
                  {t("original")} ${v.org_price}
                </span>
              </div>
            </div>

            {isDxPlusActive && (
              <>
                {timesaleEnd || (
                  <button
                    className="btn btn-action"
                    onClick={() =>
                      confirmPurchasePoint(
                        v.points as number,
                        v.price as number,
                      )
                    }
                    disabled={isButtonDisabled}
                    style={{
                      color: isButtonDisabled ? "#808080" : undefined,
                      cursor: isButtonDisabled ? "not-allowed" : "pointer",
                      backgroundColor: isButtonDisabled ? "#000" : undefined,
                    }}
                  >
                    {t("buyB")}
                  </button>
                )}
              </>
            )}

            {!isDxPlusActive && (
              <>
                {timesaleEnd || (
                  <Link
                    href="/member/dxplus"
                    className="btn btn-action"
                    target="_parent"
                  >
                    {t("dxplusInfoLink")}
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="notice-sec">
            <p>
              {t.rich("cardInfo", {
                linktag: (chunks) => linkCard(chunks as string),
              })}
            </p>
          </div>

          {timesaleEnd && (
            <div className="overlay">
              <p className="error-box">{t("timesaleend")}</p>
            </div>
          )}
        </div>
      </div>
      {purchaseModal}
    </>
  )
}
