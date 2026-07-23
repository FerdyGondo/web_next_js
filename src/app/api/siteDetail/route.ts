import axios from "axios"
import { logger } from "@/app/lib/logger"
import { redisGet, redisSet } from "@/app/lib/redis"
import { DX_SITE_DETAIL, SITE_DETAIL_CACHE_KEY } from "@/app/conf/siteDetail"
import { callGetSiteDetailAPI } from "@/app/lib/whitelabel"

export async function POST(request: Request) {
  logger.info("api->getWhitelabelConf")

  const accessOrigin = request.headers.get("origin") as string

  // Handle preflight OPTIONS request
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": accessOrigin,
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    })
  }

  const host = (await request.json()).host
  logger.info("api->POST->host")
  logger.info(host)

  const url = process.env.ENV === "dev" ? "local.dxlive.01.stg.vc" : host

  // for dxlive domain, return the default site detail
  if (host.includes(".dxlive.com") || host.includes(".dxlive.01")) {
    return new Response(JSON.stringify(DX_SITE_DETAIL))
  }

  const cacheName = `${SITE_DETAIL_CACHE_KEY}_${url}`
  const WL_CACHE_TIME = process.env.ENV !== "dev" ? 3600 : 120 // 1 hour

  const cachedWL = await redisGet(cacheName)
  if (cachedWL) {
    return new Response(JSON.stringify(cachedWL))
  }

  const result = await callGetSiteDetailAPI(url)
  redisSet(cacheName, result, WL_CACHE_TIME)
  logger.info(result)

  return new Response(JSON.stringify(result))
}
