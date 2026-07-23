import { ORIGIN } from "@/app/conf/config"
import { UserType } from "@/types/user"
import { getUser } from "@/app/lib/auth"
import { logger } from "@/app/lib/logger"
import { redisSet, redisGet, redisDel } from "@/app/lib/redis"
import PerformerModel from "../../../model/performerModel"
import ContactModel from "../../../model/contactModel"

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

export async function POST(request: Request) {
  const accessOrigin = request.headers.get("origin") as string
  const { performer_name, method } = await request.json()

  logger.info("API->updateFavorites: " + performer_name + " " + method)
  const loginUser = (await getUser()) as UserType
  //const loginUser = { user_id: 35385920, user_type: 206 } as User
  logger.info("==== loginUser ====")
  logger.info(loginUser)
  const viewer_id =
    Object.keys(loginUser).length === 0 ? 0 : (loginUser.user_id as number)

  logger.info("viewer_id: " + viewer_id)
  logger.info("performer_name: " + performer_name)
  logger.info("method: " + method)

  if (
    !performer_name ||
    !method ||
    !["add", "delete"].includes(method) ||
    viewer_id === 0
  ) {
    return new Response(
      JSON.stringify({ errorCode: 1, message: "fail" }),
      Header(accessOrigin),
    )
  }

  //get the performer info from cache
  let performer_id = null
  const cacheName = `webrtc_pfinfo_api_${performer_name}_${viewer_id}`
  const performer = await redisGet(cacheName)
  if (performer) {
    performer_id = performer.user_id as number
  } else {
    const performerInfo = await new PerformerModel().getPerformerByName(
      performer_name,
    )
    if (performerInfo) {
      performer_id = performerInfo.user_id as number
      console.log("API->getPerformerByName")
    }
  }

  if (!performer_id) {
    return new Response(
      JSON.stringify({ errorCode: 1, message: "fail" }),
      Header(accessOrigin),
    )
  }

  const contactModel = new ContactModel()
  const result = await contactModel.updateFavorite(
    method,
    loginUser,
    performer_name,
    performer_id,
  )
  if (result.errorCode === 0) {
    //remove performer favorite
    const favCacheName = `getFavorites_${performer_id}`
    redisDel(favCacheName)
    //remove performerInfo redis
    redisDel(cacheName)
  }

  return new Response(JSON.stringify(result), Header(accessOrigin))
}
