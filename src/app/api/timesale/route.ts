import { getUser } from "@/app/lib/auth"
import { getSiteDetail } from "@/app/lib/whitelabel"
import { getVisibleTimesale } from "@/app/lib/timesaleVisibility"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

export async function GET() {
  const loginUser = (await getUser()) as UserType

  let show_time_sales = 0
  if (Object.keys(loginUser).length > 0) {
    const whitelabel = await getSiteDetail()
    const visibleTimesale = await getVisibleTimesale(
      loginUser.master_user_id as number,
      whitelabel,
    )
    logger.info("home->timesale")
    logger.info(visibleTimesale.timesale)
    show_time_sales = visibleTimesale.showTimeSales
  }

  return new Response(JSON.stringify(show_time_sales))
}
