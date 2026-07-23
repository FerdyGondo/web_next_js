import { redirect } from "@/app/lib/navigation"
import { issueLoginPoint as _issueLoginPoint } from "./action"
import { getUser } from "@/app/lib/auth"
import CouponModel from "@/app/model/couponModel"
import Message from "./message"
import IssueLoginPoint from "./issueLoginPoint"
import { UserType } from "@/types/user"
import { COUPONINTERNAL } from "@/app/conf/config"
import { logger } from "@/app/lib/logger"

export default async function Page(props: {
  params: Promise<{ locale: string; internal: string }>
}) {
  const params = await props.params

  const { locale, internal } = params

  logger.info("member->thankyou")
  logger.info(internal)

  if (!COUPONINTERNAL.includes(internal)) {
    redirect({ href: "/home", locale })
  }

  const loginUser = (await getUser(true)) as UserType
  const couponModel = new CouponModel()
  const validCoupon = await couponModel.checkValidCoupon(loginUser, 0, true)
  logger.info("member->thankyou->validCoupon")
  logger.info(validCoupon)

  return (
    <main>
      {Object.keys(validCoupon).length === 0 ? (
        <IssueLoginPoint locale={locale} internal={internal} />
      ) : (
        <Message
          // Login points will only be issued once every 24 hours.
          error={"error2"}
          formatted_date_end={validCoupon.formatted_date_end}
          date_end={validCoupon.date_end}
        />
      )}
    </main>
  )
}
