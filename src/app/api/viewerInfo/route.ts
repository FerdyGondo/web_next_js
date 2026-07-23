import { getUser } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import ActiveSessionModel from "@/app/model/activeSessionModel"
import MailboxModel from "@/app/model/mailboxModel"
import ContactModel from "@/app/model/contactModel"
import CouponModel from "@/app/model/couponModel"
import { redisSet, redisGet } from "@/app/lib/redis"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import { ORIGIN } from "@/app/conf/config"

// return header
const Header = (origin: string) => {
  if (ORIGIN.includes(origin)) {
    return {
      status: 200,
      headers: {
        "Access-Control-Allow-Credentials": "true",
        "Access-Control-Allow-Origin": origin || "*",
        "Access-Control-Allow-Methods": "GET, POST",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
        "Access-Control-Max-Age": "86400",
      },
    }
  } else {
    return {}
  }
}

export async function GET(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  logger.info("api->viewerInfo")
  logger.info(accessOrigin)
  logger.info(request.headers)

  const loginUser = (await getUser()) as UserType

  if (Object.keys(loginUser).length === 0) {
    return new Response(JSON.stringify({}), Header(accessOrigin))
  }

  const viewer = await redisGet(`viewerInfo_${loginUser?.user_id}`)

  if (viewer) {
    return new Response(JSON.stringify(viewer), Header(accessOrigin))
  }

  const [points, ranking, royal, usertype, targetAmount, subscription] =
    await new UserModel().getUserInfo(loginUser)

  const [onlinePerformers, activeOnlinePerformersCount, onlinePerformersCount] =
    await new ActiveSessionModel().getOnlinePerformers()

  const numUnread = await new MailboxModel().countNewMessages(loginUser)
  const [favoritePerformerOnlineCount, favoritePerformerCount] =
    await new ContactModel().getFavoriteCount(loginUser)

  const couponModel = new CouponModel()
  const coupon = await couponModel.getBalance(loginUser)
  const validCoupon = await couponModel.checkValidCoupon(loginUser)
  const canIssueCoupon = Object.keys(validCoupon).length === 0 ? true : false

  const viwerInfo = {
    user_name: loginUser.user_name,
    points: points,
    ranking: ranking,
    royal: royal,
    usertype: usertype,
    targetAmount: targetAmount,
    numUnread: numUnread,
    onlineCount: {
      activeOnlinePerformersCount: activeOnlinePerformersCount,
      onlinePerformersCount: onlinePerformersCount,
    },
    favoritePerformerOnlineCount: favoritePerformerOnlineCount,
    favoritePerformerCount: favoritePerformerCount,
    coupon: coupon,
    canIssueCoupon: canIssueCoupon,
    subscription: subscription,
  }

  //  set vieer info for rtcstatic preview
  redisSet(`viewerInfo_${loginUser?.user_id}`, viwerInfo, 30)

  return new Response(JSON.stringify(viwerInfo), Header(accessOrigin))
}
