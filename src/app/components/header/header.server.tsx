import Header from "./header"
import { getUser } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import ActiveSessionModel from "@/app/model/activeSessionModel"
import MailboxModel from "@/app/model/mailboxModel"
import ContactModel from "@/app/model/contactModel"
import CouponModel from "@/app/model/couponModel"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import ViewerModel from "@/app/model/viewerModel"
import { getVauthCookie, setLastLoginCookie } from "@/app/lib/util"
import { CookieType } from "@/types/cookie"
import { headers } from "next/headers"

export default async function Page({
  locale,
  whitelabel,
}: {
  locale: string
  whitelabel: any
}) {
  logger.info("backend->header")

  const loginUser = (await getUser()) as UserType
  const timestamp: number = new Date().getTime()

  const getUserInfo = async () => {
    "use server"

    let user = await new UserModel().getUser30SecCache(
      loginUser.user_id as number,
    )

    const viewer = await new ViewerModel().getViewer(
      loginUser.user_id as number,
    )

    user = { ...user, categories: viewer?.categories || "" }

    const [points, ranking, usertype, targetAmount, subscription] =
      await new UserModel().getUserInfo(user)

    logger.info("component->header")
    logger.info(loginUser)
    logger.info(points)
    logger.info(ranking)
    logger.info(usertype)
    logger.info(targetAmount)
    logger.info(subscription)
    logger.info(user)

    return [points, ranking, usertype, targetAmount, subscription, user]
  }

  const getUnread = async () => {
    "use server"

    const numUnread = await new MailboxModel().countNewMessages(loginUser)
    logger.info("BackendHeader->countNewMessages")
    logger.info(numUnread)

    return numUnread
  }

  const getCount = async () => {
    "use server"
    const [
      onlinePerformers,
      activeOnlinePerformersCount,
      onlinePerformersCount,
    ] = await new ActiveSessionModel().getOnlinePerformers()

    const [favoritePerformerOnlineCount, favoritePerformerCount] =
      await new ContactModel().getFavoriteCount(loginUser)
    logger.info("BackendHeader->getFavoriteCount")
    logger.info(
      `favoritePerformerOnlineCount: ${favoritePerformerOnlineCount}, favoritePerformerCount: ${favoritePerformerCount}`,
    )

    return [
      activeOnlinePerformersCount,
      onlinePerformersCount,
      favoritePerformerOnlineCount,
      favoritePerformerCount,
    ]
  }

  const getCoupon = async () => {
    "use server"
    const couponModel = new CouponModel()
    let coupon = await couponModel.getBalance(loginUser)
    logger.info("BackendHeader->getCoupon")
    logger.info(coupon)
    let validCoupon = await couponModel.checkValidCoupon(loginUser)
    const formatted_date_end = validCoupon.formatted_date_end
    logger.info("BackendHeader->checkValidCoupon")
    logger.info(validCoupon)
    const canIssueCoupon = Object.keys(validCoupon).length === 0 ? true : false

    return [coupon, canIssueCoupon, formatted_date_end]
  }

  const updateLastLogin = async () => {
    "use server"

    const headerList = await headers()
    const path = headerList.get("x-pathname") || ""
    console.log("===== PATH ======")
    console.log(path)
    // update lastLogin cookie to keep track viewer session
    const vauthCookie = (await getVauthCookie()) as CookieType | any
    console.log(vauthCookie)
    if (vauthCookie && path.includes("/member")) {
      await setLastLoginCookie()
    }
  }

  return (
    <Header
      locale={locale}
      loginUser={loginUser}
      getUserInfo={getUserInfo}
      getUnread={getUnread}
      getCount={getCount}
      getCoupon={getCoupon}
      timestamp={timestamp}
      updateLastLogin={updateLastLogin}
      whitelabel={whitelabel}
      pwaURL={process.env.PWA_SETTING_URL as string}
    />
  )
}
