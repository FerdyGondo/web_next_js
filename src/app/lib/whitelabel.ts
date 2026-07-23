"use server"

import axios from "axios"
import { logger } from "@/app/lib/logger"
import { headers } from "next/headers"
import { redisGet, redisSet } from "./redis"
import { DX_SITE_DETAIL, SITE_DETAIL_CACHE_KEY } from "@/app/conf/siteDetail"
import PurchaseModel from "@/app/model/purchaseModel"

// get whitelabel site detail via api
export async function getSiteDetail() {
  console.log("whitelabel->getSiteDetail")

  const headersList = await headers()
  const host =
    process.env.ENV === "dev"
      ? "local.dxlive.01.stg.vc"
      : headersList.get("host")

  // for dxlive domain, return the default site detail
  if (host && (host.includes(".dxlive.com") || host.includes(".dxlive.01"))) {
    return DX_SITE_DETAIL
  }

  const cacheName = `${SITE_DETAIL_CACHE_KEY}_${host}`
  const WL_CACHE_TIME = process.env.ENV !== "dev" ? 3600 : 120 // 1 hour

  console.log(cacheName)
  const cachedWL = await redisGet(cacheName)
  console.log("cachedWL")
  console.log(cachedWL)
  if (cachedWL) {
    return cachedWL
  }

  try {
    // call get site detail api host should be whitelabel domain
    const result = await callGetSiteDetailAPI(host as string)
    redisSet(cacheName, result, WL_CACHE_TIME)

    return result
  } catch (error) {
    return {}
  }
}

export async function callGetSiteDetailAPI(host: string) {
  if (!host) return {}

  const header = {
    "Content-Type": "application/json",
  }

  const options =
    process.env.NODE_ENV !== "development"
      ? {
          headers: header,
          timeout: 2000,
          proxy: {
            protocol: "http",
            host: `${process.env.PROXY_HOST}`,
            port: Number(process.env.PROXY_PORT),
          },
        }
      : {
          headers: header,
          timeout: 2000,
        }

  try {
    //const WLAdminHost = https://dxwl-stg.supabase.co/functions/v1/site-details?site_fqdn=local.dxlive.01.stg.vc
    const WLAdminHost = `${process.env.WHITELABEL_OWNER_CONF_URL}${host}`
    logger.info("WLAdminHost")
    logger.info(WLAdminHost)
    const result = await axios.get(WLAdminHost, options)
    const WLObj = await result.data

    // get package_id and add it to WLObj
    if (WLObj?.site?.d2_site_id) {
      const goods = await new PurchaseModel().getWhitelabelFreeJoinGoods(
        WLObj.site.d2_site_id,
      )
      if (goods?.package_id) {
        WLObj.site.package_id = goods.package_id
      }
    }

    logger.info(WLObj)

    return WLObj
  } catch (error) {
    logger.error("getWhiteLabel->error")
    logger.error(error)
    return {}
  }
}
