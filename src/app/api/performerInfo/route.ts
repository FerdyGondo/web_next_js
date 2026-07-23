import { getUser } from "@/app/lib/auth"
import { redisSet, redisGet } from "@/app/lib/redis"
import PerformerModel from "../../model/performerModel"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import { ORIGIN } from "@/app/conf/config"
import { normalizePerformerInfo } from "@/app/lib/performerInfo"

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
        "Access-Control-Max-Age": "30", //86400
      },
    }
  } else {
    return {}
  }
}

export async function GET(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  logger.info("api->performerInfo")
  logger.info(accessOrigin)
  logger.info(request.headers)

  const { searchParams } = new URL(request.url)
  const performerName = searchParams.get("performerName") as string
  if (!performerName)
    return new Response(JSON.stringify({}), Header(accessOrigin))
  logger.info("performerName: " + performerName)

  const loginUser = (await getUser()) as UserType
  logger.info("==== loginUser ====")
  logger.info(loginUser)
  //const viewer_id = 35385920
  const viewer_id =
    Object.keys(loginUser).length === 0 ? 0 : (loginUser.user_id as number)

  logger.info("viewer_id: " + viewer_id)

  const CACHE_EXPIRED = viewer_id > 0 ? 30 : 3600

  //get the performer info from cache
  const performer = await redisGet(
    `webrtc_pfinfo_api_${performerName}_${viewer_id}`,
  )
  //const performer = null
  if (performer) {
    return new Response(JSON.stringify(performer), Header(accessOrigin))
  }

  let performerInfo = (await new PerformerModel().getPerformerInfo(
    performerName,
    viewer_id,
  )) as any

  if (performerInfo && Object.keys(performerInfo).length > 0) {
    performerInfo = normalizePerformerInfo(performerInfo)
  }

  //  set performer info for rtcstatic preview
  redisSet(
    `webrtc_pfinfo_api_${performerName}_${viewer_id}`,
    performerInfo,
    CACHE_EXPIRED,
  )

  //console.log(performerInfo)
  return new Response(JSON.stringify(performerInfo), Header(accessOrigin))
}
