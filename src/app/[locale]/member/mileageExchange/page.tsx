import MileageExchange from "./mileageExchange"
import UserMileageModel from "@/app/model/userMileageModel"
import MileagePromoModel from "@/app/model/mileagePromoModel"
import TrackingModel from "@/app/model/trackingModel"
import UserModel from "@/app/model/userModel"
import { getUser } from "@/app/lib/auth"
import { logger } from "@/app/lib/logger"
import { UserType } from "@/types/user"
import { getSiteDetail } from "@/app/lib/whitelabel"

export default async function page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  logger.info("mileageExchane")
  const loginUser = (await getUser(true)) as UserType

  const user = await new UserModel().getUser30SecCache(
    loginUser.user_id as number,
  )

  // get what user achived for promotion
  const mileagePromo = await new MileagePromoModel().get(
    loginUser.user_id as number,
    true,
  )

  // get Mileage balance
  const getMileageBalance = async (noCache: boolean) => {
    "use server"

    const mileage = await new UserMileageModel().getMileageBalance(
      loginUser.master_user_id as number,
      noCache,
    )

    return mileage
  }

  // exchange miles to points
  const exchangeMileage = async (mileage: number) => {
    "use server"

    logger.info("exchangeMileage")
    logger.info(mileage)

    const trackingRecord = await new TrackingModel().checkRecordIn5sec(
      loginUser.user_id as number,
    )
    if (trackingRecord) {
      // Since it assumed to be a double click, through(skip) conversion process : no error message
      return { result: false, errorCode: 0 }
    }

    const { result, errorCode } =
      await new UserMileageModel().exchangeMileageToPoint(mileage, user)
    logger.info("exchangeMileage->exchangeMileage")
    logger.info(result)
    logger.info(errorCode)

    return { result, errorCode }
  }

  const mileage = await getMileageBalance(true)

  logger.info("getMileageBalance")
  logger.info(mileage)
  logger.info(mileagePromo)

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()

  return (
    <MileageExchange
      locale={locale}
      loginUser={user}
      currentMileage={mileage}
      mileagePromo={mileagePromo}
      whitelabel={whitelabel}
      getMileageBalance={getMileageBalance}
      exchangeMileage={exchangeMileage}
    />
  )
}
