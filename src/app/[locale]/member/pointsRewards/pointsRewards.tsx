/* eslint-disable @next/next/no-img-element */
"use client"

import { useTranslations } from "next-intl"
import ChatBonus from "./chatBonus"
import RewardNotice205 from "./rewardNotice205"
import RewardNotice206 from "./rewardNotice206"
import RewardContentsCoupon205 from "./rewardContentsCoupon205"
import RewardContentsCoupon206 from "./rewardContentsCoupon206"
import RewardContentsMax205 from "./rewardContentsMax205"
import RewardContentsMax206 from "./rewardContentsMax206"
import { useState } from "react"
import { Link } from "@/app/lib/navigation"
import { UserType, RankingType, TargetAmountType } from "@/types/user"
import {
  REGULAR_VIEWER,
  VIP_VIEWER,
  PROMO_VIEWER,
  TIMEZONE,
} from "@/app/conf/config"
import "@/app/assets/scss/components/_exchange.scss"
import "./points-rewards.scss"

export default function PointRewards({
  locale,
  user,
  ranking,
  targetAmount,
  mileagePromo,
  monthlyEventParticipateState,
  participateMonthlyEvent,
  claimPromoCode,
}: {
  locale: string
  user: UserType
  ranking: RankingType
  targetAmount: TargetAmountType
  mileagePromo: any
  monthlyEventParticipateState: any
  participateMonthlyEvent: Function
  claimPromoCode: Function
}) {
  const t = useTranslations("PointsRewards")
  const amount_spent = ranking?.amount_spent || 0

  // dislay the last day of next month
  const today = new Date()
  const current_month = today.toLocaleString(locale, {
    month: "long",
    timeZone: TIMEZONE,
  })
  const lastday_of_nextmonth = new Date(
    today.getFullYear(),
    today.getMonth() + 2,
    0,
  )
  const next_month = lastday_of_nextmonth.toLocaleString(locale, {
    month: "numeric",
    timeZone: TIMEZONE,
  })
  const last_day = lastday_of_nextmonth.toLocaleString(locale, {
    day: "numeric",
    timeZone: TIMEZONE,
  })
  const last_month_day =
    locale != "ja" ? `${next_month}/${last_day}` : `${next_month}${last_day}`

  // open/close reward content list
  const [rewardContentsAll, setRewardContentsAll] = useState(false)
  const rewardContentsToggle = () => {
    setRewardContentsAll(!rewardContentsAll)
  }

  // participate monthly event
  const [eventParticipateState, setEventParticipate] = useState(
    monthlyEventParticipateState,
  )
  const participateEvent = async () => {
    const result = await participateMonthlyEvent()
    // result = 1 : inserted success
    // result = 0 : already exists
    // result = false : missing master_user_id
    console.log(result)

    if (result) {
      setEventParticipate(1)
    }

    if (result === 0) alert(t("alreadyInMilebackCampaign"))
    else if (result === false) alert(t("failtoMilebackCampaign"))
  }

  // claim coupon code
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [couponCount, setCouponCount] = useState(ranking?.coupon_count | 0)
  const [couponIssueStatus, setCouponIssueStatus] = useState({
    error: 0,
    coupon_code: "",
  })
  const claim = async () => {
    const { error, coupon_code, coupon_count } = await claimPromoCode()
    console.log(error)
    console.log(coupon_code)
    setCouponCount(coupon_count)
    setCouponIssueStatus({ error, coupon_code })
    setIsModalOpen(true)
  }
  const ToggleModal = () => {
    setIsModalOpen(!isModalOpen)
  }

  return (
    <main id="points-rewards-page" className="exchange-sec">
      <nav className="sub-navigation">
        <ul>
          <li className="selected">{t("PointRewards")}</li>
          <li>
            <Link href="/member/mileageExchange">{t("Mileage")}</Link>
          </li>
        </ul>
      </nav>

      <section className="point-gauge-sec exchange-convert-sec">
        <div className="container-form">
          <div className="heading-sec">
            <h1>{t("MonthlyPointsRewards")}</h1>
          </div>

          {user.user_type === PROMO_VIEWER || (
            <div className="gauge-sec">
              <div className="point-sec">
                <div className="acquired-points-sec">
                  <span className="pt">
                    {amount_spent > 30000
                      ? 30000
                      : amount_spent > 0
                        ? amount_spent
                        : 0}
                  </span>
                  /<span className="unit">{targetAmount.target}PT</span>
                </div>

                <div className="remaining-point-sec">
                  <span>{t("remaining")}</span>
                  <span className="pt">{targetAmount.remain}</span>
                  <span className="unit">PT</span>
                </div>
              </div>

              <div className="progress-bar-sec">
                <div
                  className="progress-bar anime-shine"
                  style={{ width: `${targetAmount.percent}%` }}
                ></div>
              </div>

              <div className="scale-sec">
                <span>0</span>
                <span className="max-number">
                  <span className="pt">{targetAmount.target}</span>
                  <span className="unit">PT</span>
                </span>
              </div>
            </div>
          )}

          {user.user_type === VIP_VIEWER && (
            <>
              <RewardNotice206 t={t} amount_spent={amount_spent} />
              <div className="rewards-list-Sec">
                <h3>
                  {t("YourRewards")}
                  {amount_spent >= 250 && rewardContentsAll ? (
                    <i
                      className="fa-regular fa-angle-up"
                      onClick={rewardContentsToggle}
                    ></i>
                  ) : (
                    <i
                      className="fa-regular fa-angle-down"
                      onClick={rewardContentsToggle}
                    ></i>
                  )}
                </h3>

                <ul>
                  <RewardContentsMax206
                    t={t}
                    amount_spent={amount_spent}
                    monthlyEventParticipateState={eventParticipateState}
                  />
                  {rewardContentsAll && (
                    <RewardContentsCoupon206
                      t={t}
                      amount_spent={amount_spent}
                    />
                  )}
                </ul>
              </div>
            </>
          )}

          {user.user_type === REGULAR_VIEWER && (
            <>
              <RewardNotice205 t={t} amount_spent={amount_spent} />
              <div className="rewards-list-Sec">
                <h3>
                  {t("YourRewards")}
                  {amount_spent >= 250 && rewardContentsAll ? (
                    <i
                      className="fa-regular fa-angle-up"
                      onClick={rewardContentsToggle}
                    ></i>
                  ) : (
                    <i
                      className="fa-regular fa-angle-down"
                      onClick={rewardContentsToggle}
                    ></i>
                  )}
                </h3>

                <ul>
                  <RewardContentsMax205
                    t={t}
                    amount_spent={amount_spent}
                    monthlyEventParticipateState={eventParticipateState}
                  />
                  {rewardContentsAll && (
                    <RewardContentsCoupon205
                      t={t}
                      amount_spent={amount_spent}
                    />
                  )}
                </ul>
              </div>
            </>
          )}

          {user.user_type === VIP_VIEWER && (
            <div className="rewards-exp-sec">
              {ranking?.is_svip === 1 ? (
                <h2>{t("SuperVIPrewards1")}</h2>
              ) : (
                <h2>
                  <img
                    src="/img/icon_normal_supervip_jp_symbol.svg"
                    alt="svip symbol"
                  />
                  {t("SuperVIPrewards2")}
                </h2>
              )}
              <ul>
                <li>
                  <i className="fa-solid fa-message-lines"></i>
                  {t("EarnDoubleMileagesWithSecretMessage")}
                </li>

                <li>
                  <i className="fa-regular fa-trophy-star"></i>
                  {t("TheChatLadyGetBonusMileages")}
                </li>

                <li>
                  {amount_spent < 1000 ? (
                    ranking?.is_svip === 1 ? (
                      <>
                        {t.rich("EnjoySuperVIPRewards", { br: () => <br /> })}
                        <br />(
                        {t.rich("ValidUntil", { date: ranking?.expiry_date })})
                        <br />
                        {t.rich("TheValidThroughDate", {
                          current_month: current_month,
                          last_month_day: last_month_day,
                          br: () => <br />,
                        })}
                      </>
                    ) : (
                      <>
                        {t.rich("TheValidUntilDate", {
                          current_month: current_month,
                          last_month_day: last_month_day,
                          br: () => <br />,
                        })}
                      </>
                    )
                  ) : (
                    <>
                      {t.rich("EnjoySuperVIPRewards", { br: () => <br /> })}
                      <br />(
                      {t.rich("ValidUntil", { date: ranking?.expiry_date })})
                    </>
                  )}
                </li>
              </ul>
            </div>
          )}

          {user.user_type === PROMO_VIEWER || (
            <div className="event-btn-sec">
              <p>
                {t.rich("JoinMileCampaignDesc", { br: () => <br /> })}
                <br />
              </p>

              {locale === "ja" && (
                <a
                  href="https://www.dxlive.com/event/monthlyEvent"
                  target="_blank"
                >
                  {t("SeeMoreDetails")}
                </a>
              )}

              {eventParticipateState > 0 ? (
                <button className="btn-action current" disabled={true}>
                  {t("AlreadyInMileCampaign")}
                </button>
              ) : (
                <button className="btn-action" onClick={participateEvent}>
                  {t("JoinMileCampaign")}
                </button>
              )}
            </div>
          )}

          <div className="coupon-btn-sec">
            <p>
              {t.rich("RemainingCoupons", {
                coupon: couponCount | 0,
                span: (chunks) => <span>{chunks}</span>,
              })}
            </p>
            {couponCount > 0 && (
              <button className="btn-action" onClick={claim}>
                {t("GetCoupon")}
              </button>
            )}
          </div>

          {isModalOpen &&
            (couponIssueStatus.error === 0 ? (
              <div className="overlay">
                <div className="dialog">
                  <h2>{t("CouponIssued")}</h2>
                  <p style={{ fontSize: "120%", fontWeight: "bold" }}>
                    {t("CouponCode")}：
                    <span>{couponIssueStatus.coupon_code}</span>
                  </p>
                  <p>
                    <Link
                      href={`/member/purchasePoints?coupon_code=${couponIssueStatus.coupon_code}`}
                      target="_self"
                    >
                      <div className="dialog-button-sec">
                        <button className="btn btn-primary">
                          {t("PurchaseHere")}
                        </button>
                      </div>
                    </Link>
                  </p>
                  <div onClick={ToggleModal}>{t("Close")}</div>
                </div>
              </div>
            ) : (
              <div className="overlay">
                <div className="dialog">
                  <p>
                    {t.rich(`couponIssueError${couponIssueStatus.error}`, {
                      br: () => <br />,
                    })}
                  </p>
                  <div className="dialog-button-sec">
                    <button onClick={ToggleModal}>Close</button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </section>

      {(locale === "ja" || user.user_type === PROMO_VIEWER) && (
        // consecutive bonus is for Japanese only
        // https://giganik.atlassian.net/browse/VCVWMR-125
        <section className="consecutive-chat-sec exchange-bonus-sec">
          <div className="container-form">
            <ChatBonus
              t={t}
              locale={locale}
              mileagePromo={mileagePromo}
              user_type={user.user_type as number}
            />
          </div>
        </section>
      )}
    </main>
  )
}
