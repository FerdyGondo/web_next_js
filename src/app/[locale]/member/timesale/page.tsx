import { getUser } from "@/app/lib/auth"
import { logger } from "@/app/lib/logger"
import TimesaleModel from "@/app/model/timesaleModel"
import UserModel from "@/app/model/userModel"
import { getSiteDetail } from "@/app/lib/whitelabel"
import Timesale from "./timesale"
import { TimesaleType, TimesaleGoodsType } from "@/types/timesale"
import { UserType, SubScriptionType } from "@/types/user"
import { isDxPlusTimesale } from "@/app/lib/timesale"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  logger.info("timesale")

  const loginUser = (await getUser(true)) as UserType

  const timesaleModel = new TimesaleModel()
  const timesale = (await timesaleModel.checkTimeSale(
    loginUser.master_user_id as number,
  )) as TimesaleType

  const timesaleGoods =
    (await timesaleModel.getTimeSaleGoods()) as TimesaleGoodsType[]

  const subscription = (await new UserModel().getSubscription(
    loginUser.master_user_id as number,
  )) as SubScriptionType

  const purchasePoint = async (
    point: number,
    four_digits?: any,
    expDate?: string,
  ) => {
    "use server"
    logger.info("timesale->purchasePoint")
    logger.info(
      `point: ${point}, four_gidits: ${four_digits}, expDate: ${expDate}`,
    )

    const response_code = await new TimesaleModel().purchaseTimesalePoint(
      point,
      four_digits,
      expDate,
    )
    logger.info(`timesale->purchaseTimesalePoint`)
    logger.info(response_code)

    return response_code
  }

  if (Object.keys(loginUser).length === 0) {
    return null
  }

  if (!timesale || Object.keys(timesale).length === 0) {
    return <div>No active timesale</div>
  }

  if (!timesaleGoods || timesaleGoods.length === 0) {
    return <div>No timesale products available</div>
  }

  // Don't show DXPlus timesale on whitelabel sites
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel && isDxPlusTimesale(timesale.goods_set_id)) {
    return <div>No active timesale</div>
  }

  return (
    <Timesale
      locale={locale}
      loginUser={loginUser}
      timesale={timesale}
      timesaleGoods={timesaleGoods}
      purchasePoint={purchasePoint}
      isDxPlusActive={subscription?.is_active === 1}
    />
  )
}
