"use client"
/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect } from "react"
import { Link } from "@/app/lib/navigation"
import { useTranslations } from "next-intl"
import {
  UserType,
  RankingType,
  RoyalType,
  TargetAmountType,
  SubScriptionType,
} from "@/types/user"
import { DEFAULTINTERNAL } from "@/app/conf/config"
import { DAY_IN_SEC, HOUR_IN_SEC, MIN_IN_SEC, SEC } from "@/app/conf/time"
import { VIP_VIEWER, PROMO_VIEWER } from "@/app/conf/config"

export default function MemberMenu({
  loginUser,
  handleClick,
  goToMailbox,
  clearLocalStorage,
  locale,
  t,
  open,
  getUserInfo,
  numUnread,
  getCount,
  getCoupon,
  timestamp,
  path,
  whitelabel,
}: {
  loginUser: UserType
  handleClick: React.MouseEventHandler<HTMLLIElement>
  goToMailbox: React.MouseEventHandler<HTMLLIElement>
  clearLocalStorage: React.MouseEventHandler<HTMLAnchorElement>
  locale: string
  t: Function
  open: boolean
  getUserInfo: Function
  numUnread: number
  getCount: Function
  getCoupon: Function
  timestamp: number
  path: string
  whitelabel: any
}) {
  const ut = useTranslations("userType")
  const subt = useTranslations("subscription")
  const couponIssueUrl = `/member/thankyou/${DEFAULTINTERNAL}` // mar2025thankyou

  const isSubscription = locale === "ja" ? true : false

  const [user, setUser] = useState({
    user_name: loginUser.user_name,
    user_type: loginUser.user_type,
  })
  const [points, setPoints] = useState({ points: 0 })
  const [ranking, setRanking] = useState({}) as RankingType | any
  const [usertype, setUsertype] = useState("")
  const [targetAmount, setTargetAmount] = useState({}) as TargetAmountType | any
  const [subscription, setSubscription] = useState({}) as SubScriptionType | any
  const [isProSubAnchor, setIsProSubAnchor] = useState("")
  const [isPhoenixUser, setIsPhoenixUser] = useState(false)

  const [activeOnlinePerformersCount, setActiveOnlinePerformersCount] =
    useState(0)
  const [onlinePerformersCount, setOnlinePerformersCount] = useState(0)
  const [favoritePerformerOnlineCount, setFavoritePerformerOnlineCount] =
    useState(0)
  const [favoritePerformerCount, setFavoritePerformerCount] = useState(0)

  const [coupon, setCoupon] = useState(0)
  const [canIssueCoupon, setCanIssueCoupon] = useState(false)
  const [timer, setTimer] = useState("")
  const [isTimerEnd, setTimerEnd] = useState(false)

  const userData = async () => {
    const [points, ranking, usertype, targetAmount, subscription, user] =
      await getUserInfo()

    setUser({ user_name: user.user_name, user_type: user.user_type })
    setPoints(points)
    setRanking(ranking)
    setUsertype(usertype)
    setTargetAmount(targetAmount)
    setSubscription(subscription)
    setIsProSubAnchor(subscription.subscription_type === 2 ? "#field-pro" : "")
    setIsPhoenixUser(user?.categories?.includes("9020"))

    const [
      activeOnlinePerformersCount,
      onlinePerformersCount,
      favoritePerformerOnlineCount,
      favoritePerformerCount,
    ] = await getCount()

    setActiveOnlinePerformersCount(activeOnlinePerformersCount)
    setOnlinePerformersCount(onlinePerformersCount)
    setFavoritePerformerOnlineCount(favoritePerformerOnlineCount)
    setFavoritePerformerCount(favoritePerformerCount)

    const [coupon, canIssueCoupon, formatted_date_end] = await getCoupon()

    setCoupon(coupon)
    setCanIssueCoupon(canIssueCoupon)

    const target = new Date(formatted_date_end).getTime()

    // timer start
    const intervalID = setInterval(() => {
      const now = new Date(
        new Date().toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" }),
      ).getTime()

      const difference = target - now

      const hour = Math.floor((difference % DAY_IN_SEC) / HOUR_IN_SEC)
      const min = Math.floor((difference % HOUR_IN_SEC) / MIN_IN_SEC)
      const sec = Math.floor((difference % MIN_IN_SEC) / SEC)

      if (difference < 0) {
        clearInterval(intervalID)
        setTimer("")
        setTimerEnd(true)
      } else if (hour === 0 && min <= 60) {
        setTimer(`${min < 10 ? "0" + min : min}:${sec < 10 ? "0" + sec : sec}`)
      } else {
        setTimer("")
      }
    }, SEC) as NodeJS.Timeout
  }

  useEffect(() => {
    if (open) {
      // when the menu is open, get data
      userData()
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <>
      <li onClick={handleClick} className="vw-info-sec">
        <Link href={`/member/profile`} className="vw-profile-sec">
          <img
            src={`${process.env.NEXT_PUBLIC_IMAGE_URL}/WebArchive/Viewers/${user.user_name}/thumbs/LinkedImage.jpg?${timestamp}`}
            className="vw-profile-image"
            alt="profileImage"
          />

          <div className="vw-meta-sec">
            <div className="vw-meta-name">
              {user.user_name}
              {isPhoenixUser ? (
                <img
                  src="/img/icon_phoenix.svg"
                  alt="icon_normal_supervip_jp_symbol"
                />
              ) : user.user_type === VIP_VIEWER ? (
                ranking?.is_svip ? (
                  <img
                    src="/img/icon_normal_supervip_jp_symbol.svg" //"/img/icons/icon_normal_supervip_jp_symbol.svg"
                    alt="icon_normal_supervip_jp_symbol"
                  />
                ) : (
                  <img
                    src="/img/icon_normal_new_vip_jp_symbol.svg"
                    alt="icon_normal_new_vip_jp_symbol"
                  />
                )
              ) : null}
            </div>
            <div className="vw-meta-desc animate-glow glow-text">
              <span className="vw-meta-rank">
                {isPhoenixUser ? ut(`prestige`) : ut(`${usertype}`)}
              </span>
              <span className="point-sec">
                <span className="amount">
                  {points.points > 0 ? points.points : 0}
                </span>
                pt
              </span>
            </div>
          </div>
        </Link>

        {/*  WL-83 DX only Member Points Rewards Status */}
        {whitelabel?.site?.whitelabel ? null : (
          <Link href={`/member/pointsRewards`} className="gauge-sec">
            <div className="poin-sec">
              <div className="acquired-points-sec">
                <span className="aquired-point">
                  {ranking.amount_spent > 30000
                    ? 30000
                    : ranking.amount_spent > 0
                      ? ranking.amount_spent
                      : 0}
                  /
                </span>
                <span>{targetAmount.target}PT</span>
              </div>
              <div className="remaining-point-sec">
                {locale === "ja" ? (
                  <>
                    <span>あと</span>
                    <span className="remainingPoint">
                      {targetAmount.remain}
                    </span>
                    <span className="remainingPointTxt">PT</span>
                  </>
                ) : (
                  <>
                    <span className="remainingPoint">
                      {targetAmount.remain}
                    </span>
                    <span className="remainingPointTxt">
                      pt to the next tier
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="progress-bar-sec">
              <div
                className="progress-bar animate-glow"
                style={{ width: `${targetAmount.percent}%` }}
              ></div>
            </div>
          </Link>
        )}
      </li>
      <li onClick={handleClick}>
        <a
          className={`block p-4 rounded ${path.includes("home") && "active"}`}
          href={`/home`}
          onClick={clearLocalStorage}
        >
          {t("home")}
          <span className="menu-numbers">
            ({activeOnlinePerformersCount}/{onlinePerformersCount})
          </span>
        </a>
      </li>
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("profile") && "active"
          }`}
          href={`/member/profile`}
        >
          {t("profile")}
        </Link>
      </li>
      {/* ranking */}
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("ranking") && "active"
          }`}
          href={`/ranking`}
        >
          {t("ranking")}
        </Link>
      </li>
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("favorite") && "active"
          }`}
          href={`/member/favorite`}
        >
          {t("favorite")}
          <span className="menu-numbers">
            ({favoritePerformerOnlineCount}/{favoritePerformerCount})
          </span>
        </Link>
      </li>
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("report") && "active"
          }`}
          href={`/member/report`}
        >
          {t("chatHistory")}
        </Link>
      </li>
      {/*  WL-83 DX only Member Points Rewards Status */}
      {whitelabel?.site?.whitelabel ? (
        <li onClick={handleClick}>
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("mileageExchange") && "active"
            }`}
            href={`/member/mileageExchange`}
          >
            {t("mileageExchange")}
          </Link>
        </li>
      ) : (
        <li onClick={handleClick}>
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("pointsRewards") && "active"
            }`}
            href={`/member/pointsRewards`}
          >
            {t("bonus")}
          </Link>
        </li>
      )}
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("purchasePoints") && "active"
          }`}
          href={`/member/purchasePoints`}
        >
          {t("pointPurchase")}

          {/* http://redmine.vc/issues/16228 */}
          {/* show on sale badge for promo viewer */}
          {user.user_type === PROMO_VIEWER && !whitelabel?.site?.whitelabel && (
            <span className="on-sale-badge">{t("onSale")}</span>
          )}
        </Link>
      </li>
      {/*  WL-83 DX only Member Points Rewards Status */}
      {whitelabel?.site?.whitelabel ? null : (
        <li onClick={handleClick}>
          <Link
            href={`/member/dxplus`}
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("dxplus") && "active"
            }`}
          >
            {subt("title")}

            {subscription.is_active || 0 > 0 ? (
              <span className="menu-status">
                ・ {subt(`${subscription.subscription_type}`)}
              </span>
            ) : (
              <span className="menu-sub-button">{subt("0")}</span>
            )}
          </Link>
        </li>
      )}
      <li onClick={handleClick}>
        {canIssueCoupon || isTimerEnd ? (
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("thankyou") && "active"
            }`}
            href={couponIssueUrl}
          >
            {t("loginPT")}
            <span className="menu-sub-button">{t("claim")}</span>
          </Link>
        ) : (
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("thankyou") && "active"
            }`}
            href={couponIssueUrl}
            prefetch={false}
          >
            {t("loginPT")}
            <span className="menu-numbers">
              ({Number(coupon).toFixed(2)}pt)
            </span>
            <span className="menu-countdown">{timer}</span>
          </Link>
        )}
      </li>
      {/*  WL-83 DX only Mailbox */}
      {whitelabel?.site?.whitelabel ? null : (
        <li onClick={goToMailbox}>
          <a
            className="block p-4 hover:text-blue-500 rounded"
            href={
              locale === "ja"
                ? `${process.env.NEXT_PUBLIC_MAILBOX_URL}`
                : `${process.env.NEXT_PUBLIC_EN_PC_SITE_URL}/mailbox`
            }
          >
            {t("mail")}
            <span className="menu-numbers">({numUnread | 0})</span>
          </a>
        </li>
      )}
      {/*  RM16415 Link to Blog DX JP Only */}
      {!whitelabel?.site?.whitelabel && locale === "ja" ? (
        <li onClick={handleClick}>
          <Link
            className={`block p-4 hover:text-blue-500 rounded ${
              path.includes("blog") && "active"
            }`}
            href={`${process.env.NEXT_PUBLIC_PC_SITE_URL}/blog`}
          >
            {t("blog")}
          </Link>
        </li>
      ) : null}
      <li onClick={handleClick}>
        <Link
          className={`block p-4 hover:text-blue-500 rounded ${
            path.includes("faq") && "active"
          }`}
          href={`/faq`}
        >
          {t("faq")}
        </Link>
      </li>
      <li onClick={handleClick}>
        <Link
          className="block p-4 hover:text-blue-500 rounded"
          href="/logout"
          prefetch={false}
          onClick={clearLocalStorage}
        >
          {t("logout")}
        </Link>
      </li>
    </>
  )
}
