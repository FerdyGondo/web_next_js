import { getUser } from "@/app/lib/auth"
import { UserType } from "@/types/user"
import UserModel from "@/app/model/userModel"
import UserSubscriptionModel from "@/app/model/userSubscriptionModel"
import DxplusContent from "./dxplusContent"
import { logger } from "@/app/lib/logger"

export default async function dxplus(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params
  const loginUser = (await getUser(true)) as UserType
  const subscription = await new UserModel().getSubscription(
    loginUser.master_user_id as number,
  )

  // clear cache when open dxplus purchase page
  const clearCache = async (plan: number) => {
    "use server"

    await new UserSubscriptionModel().clearCache(
      loginUser.master_user_id as number,
      plan,
    )
  }

  return (
    <DxplusContent
      locale={locale}
      loginUser={loginUser}
      subscription={subscription}
      clearCache={clearCache}
    />
  )
}
