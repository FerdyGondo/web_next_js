import { getUser } from "@/app/lib/auth"
import { getVisibleTimesale } from "@/app/lib/timesaleVisibility"
import { getSiteDetail } from "@/app/lib/whitelabel"
import TimesaleModel from "@/app/model/timesaleModel"
import UserModel from "@/app/model/userModel"
import { logger } from "@/app/lib/logger"
import { ActiveTimesaleResponse, TimesaleGoodsType } from "@/types/timesale"
import { SubScriptionType, UserType } from "@/types/user"

export async function GET() {
  const response = {
    showTimeSales: 0,
    loginUser: null,
    timesale: null,
    timesaleGoods: [],
    isDxPlusActive: false,
  } as ActiveTimesaleResponse

  const authUser = (await getUser()) as UserType
  if (Object.keys(authUser).length === 0) {
    return new Response(JSON.stringify(response))
  }

  const whitelabel = await getSiteDetail()
  const visibleTimesale = await getVisibleTimesale(
    authUser.master_user_id as number,
    whitelabel,
  )

  logger.info("home->timesale")
  logger.info(visibleTimesale.timesale)

  if (!visibleTimesale.showTimeSales || !visibleTimesale.timesale) {
    return new Response(
      JSON.stringify({
        ...response,
        showTimeSales: visibleTimesale.showTimeSales,
        timesale: visibleTimesale.timesale,
      }),
    )
  }

  const [loginUser, timesaleGoods, subscription] = await Promise.all([
    new UserModel().getUserByID(
      authUser.user_id as number,
    ) as Promise<UserType>,
    new TimesaleModel().getTimeSaleGoods() as Promise<TimesaleGoodsType[]>,
    new UserModel().getSubscription(
      authUser.master_user_id as number,
    ) as Promise<SubScriptionType>,
  ])

  return new Response(
    JSON.stringify({
      showTimeSales: visibleTimesale.showTimeSales,
      loginUser,
      timesale: visibleTimesale.timesale,
      timesaleGoods: Array.isArray(timesaleGoods) ? timesaleGoods : [],
      isDxPlusActive: subscription?.is_active === 1,
    } as ActiveTimesaleResponse),
  )
}
