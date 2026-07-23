import { getUser } from "@/app/lib/auth"
import { logger } from "@/app/lib/logger"
import TimesaleModel from "@/app/model/timesaleModel"
import { UserType } from "@/types/user"

export async function POST(request: Request) {
  const loginUser = (await getUser()) as UserType
  if (Object.keys(loginUser).length === 0) {
    return new Response(JSON.stringify(0), { status: 401 })
  }

  const { point, four_digits, expDate } = await request.json()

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

  return new Response(JSON.stringify(response_code))
}
