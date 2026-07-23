import PointRewards from "./pointsRewards"
import { getUser } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import PromoModel from "@/app/model/promoModel"
import MonthlyEventModel from "@/app/model/monthlyEventModel"
import MileagePromoModel from "@/app/model/mileagePromoModel"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import { redirect } from "@/app/lib/navigation"

export default async function Page(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params
  const { locale } = params

  logger.info("pointsRewards")
  const loginUser = (await getUser(true)) as UserType

  const user = await new UserModel().getUser30SecCache(
    loginUser.user_id as number,
  )
  if (!user?.master_user_id || !user?.user_id) {
    redirect({ href: `/login?redirect=/${locale}/home`, locale })
  }

  // Gauge that indicates how much the user spended
  const [points, ranking, usertype, targetAmount, subscription] =
    await new UserModel().getUserInfo(user)
  logger.info("ranking")
  logger.info(ranking)

  // Check participation status of MonthlyEvent
  const monthlyEventParticipateState =
    await new MonthlyEventModel().checkParticipate(
      user.master_user_id as number,
    )
  logger.info("monthlyEvent")
  logger.info(monthlyEventParticipateState)

  // consecutive bonus
  const mileagePromo = await new MileagePromoModel().get(
    user.user_id as number,
    true,
  )
  logger.info("mileagePromo")
  logger.info(mileagePromo)

  const participateMonthlyEvent = async () => {
    "use server"

    const result = await new MonthlyEventModel().joinEvent(
      user as UserType,
      locale as string,
    )
    // result = 1 : inserted success
    // result = 0 : already exists
    // result = false : missing master_user_id

    return result
  }

  const claimPromoCode = async () => {
    "use server"

    const result = await new PromoModel().claim(user)
    return result
  }

  return (
    <PointRewards
      locale={locale}
      user={user}
      ranking={ranking}
      targetAmount={targetAmount}
      mileagePromo={mileagePromo}
      monthlyEventParticipateState={monthlyEventParticipateState}
      participateMonthlyEvent={participateMonthlyEvent}
      claimPromoCode={claimPromoCode}
    />
  )
}
