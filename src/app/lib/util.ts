"use server"

import { cookies, headers } from "next/headers"
import md5 from "md5"
import { VIP, COOKIE_EXPIRED_DAYS, AUTH_TIMEOUT } from "../conf/config"
import { CAMPAIGN, endDateMS, startDateMS } from "@/app/conf/campaign"
import { TokenUserType, UserType } from "@/types/user"
import { CookieType } from "@/types/cookie"
import { logger } from "../lib/logger"
import { getSiteDetail } from "@/app/lib/whitelabel"
import net from "net"
import jwt from "jsonwebtoken"

const vauthSiteKey = "FEDuEC0J"

export async function parseVauth(md5String: string) {
  logger.info("util->parseVauth")
  const token = md5String.split(":")

  if (
    token[8] !==
    md5(
      `${token[0]}:${token[1]}:${token[2]}:${token[3]}:${token[4]}:${token[5]}:${token[6]}:${token[7]}:${vauthSiteKey}`,
    )
  ) {
    logger.error("md5 is fail")
    logger.error(md5String)
    return false
  }

  if (await isExpired(parseInt(token[7], 10))) {
    logger.error("cookie is expired")
    logger.error(md5String)
    return false
  }

  const vip = VIP.includes(parseInt(token[2], 10)) ? 1 : 0
  const returnObj = {
    user_name: token[0],
    user_id: parseInt(token[1], 10),
    user_type: parseInt(token[2], 10),
    site_id: parseInt(token[3], 10),
    night_work_flag: parseInt(token[4], 10),
    ip_address: token[5],
    master_user_id: parseInt(token[6], 10),
    issue_time: token[7],
    vauth: md5String,
    vip: vip,
  }

  return returnObj
}

export async function getVauth(user: UserType) {
  const issue_time = Math.floor(Date.now() / 1000)

  const md5String = md5(
    `${user.user_name}:${user.user_id}:${user.user_type}:${user.site_id}:${user.night_work_flag}:${user.ip_address}:${user.master_user_id}:${issue_time}:${vauthSiteKey}`,
  )
  const vauth = `${user.user_name}:${user.user_id}:${user.user_type}:${user.site_id}:${user.night_work_flag}:${user.ip_address}:${user.master_user_id}:${issue_time}:${md5String}`
  logger.info("util->getVauth")
  logger.info(vauth)

  return vauth
}

export async function setVauthCookie(user: UserType) {
  const issue_time = Math.floor(Date.now() / 1000)

  const md5String = md5(
    `${user.user_name}:${user.user_id}:${user.user_type}:${user.site_id}:${user.night_work_flag}:${user.ip_address}:${user.master_user_id}:${issue_time}:${vauthSiteKey}`,
  )
  const vauth = `${user.user_name}:${user.user_id}:${user.user_type}:${user.site_id}:${user.night_work_flag}:${user.ip_address}:${user.master_user_id}:${issue_time}:${md5String}`
  logger.info("util->setLoginUser")
  logger.info(vauth)

  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "vauth",
    value: vauth,
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.THIRTY),
    path: "/",
    domain: cookieDomain,
  })

  return vauth
}

// we need this feature to update vauth cookie issue_time
// because vauth cookie is expired after 1 day in vauth check in remoting
export async function updateIssueTime() {
  //const vauth = await getVauthCookie()
  //if (vauth?.value) {
  //  const vauthObj = await parseVauth(vauth.value)
  //  if (vauthObj) {
  //    await setVauthCookie(vauthObj)
  //}
  //}
}

export async function getVauthCookie() {
  return (await cookies()).get("vauth") as CookieType
}

// get netiA string from http://auth.d2p/getNetiA
// bake netiA cookie
export async function setNetiA(token: string) {
  try {
    // getNetiA and bake
    console.log("====== setNetiA =======")
    const getNetiAUrl = `${process.env.NEXT_PUBLIC_AUTH_API}/getNetiA`
    const netiARes = await fetch(getNetiAUrl, {
      method: "POST",
      body: JSON.stringify({
        token: token,
      }),
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(AUTH_TIMEOUT),
    })

    const netiA = await netiARes.json()
    console.log(netiA)

    if (netiA.netia) {
      logger.info("Successfully get NetiA cookie")
      logger.info(netiA)
      await setNetiACookie(netiA.netia)
    } else {
      logger.error("Failed to get NetiA cookie")
      logger.error(getNetiAUrl)
      logger.error(token)
      logger.error(netiA)
    }
  } catch (err) {
    logger.error("Failed to request http://auth.d2p/getNetiA", err)
  }
}

// bake netiA cookie
export async function setNetiACookie(netiA: string) {
  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "NetiA",
    value: netiA,
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.NINETY),
    path: "/",
    domain: cookieDomain,
  })
}

export async function getLastLoginCookie() {
  return (await cookies()).get("lastLogin") as CookieType
}

export async function setLastLoginCookie() {
  const issue_time = Math.floor(Date.now() / 1000)
  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "lastLogin",
    value: issue_time.toString(),
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.ONE),
    path: "/",
    domain: cookieDomain,
  })
}

export async function refreshToken(token: string) {
  try {
    // refresh token
    console.log("====== refreshToken =======")
    const url = `${process.env.NEXT_PUBLIC_AUTH_API}/refreshToken`
    const res = await fetch(url, {
      method: "POST",
      body: JSON.stringify({
        token: token,
      }),
      headers: {
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(AUTH_TIMEOUT),
    })

    if (res.ok) {
      const data = await res.json()
      console.log(data)

      if (data.status === "success" && data.token) {
        logger.info("Successfully refresh token")
        logger.info(data)
        await setTokenCookie(data.token)
        await decodeToken(data.token)
        return data.token as string
      }
    } else {
      logger.error("Failed to refresh token")
      logger.error(url)
      logger.error(token)
      return ""
    }
  } catch (err) {
    logger.error("Failed to request http://auth.d2p/refreshToken", err)
    return ""
  }
}

// bake token cookie
export async function setTokenCookie(token: string) {
  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "token",
    value: token,
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.THIRTY),
    path: "/",
    domain: cookieDomain,
  })
}

export async function decodeToken(token: string) {
  const decodeToken = jwt.verify(
    token,
    process.env.NEXTAUTH_SECRET as string,
  ) as TokenUserType
  logger.info(decodeToken)

  return decodeToken
  /*
  info: {
    uid: 36110889,
    iat: 1755878239,
    exp: 1756483039,
  }
  */
}

export async function isExpired(issue_time: number) {
  logger.info("util->isExpired")
  const session_time_limit = 2592000 // 30 day(30 * 24 * 60 * 60) in seconds
  const current_time = Math.floor(Date.now() / 1000)

  if (current_time > issue_time + session_time_limit) {
    return true
  }

  logger.info(`currentTime: ${current_time}`)
  logger.info(`issueTime: ${issue_time}`)
  return false
}

export async function deleteLoginCookie() {
  logger.info("util->deleteLoginCookie")

  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "vauth",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
  ;(await cookies()).set({
    name: "lastLogin",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
  ;(await cookies()).set({
    name: "token",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
  ;(await cookies()).set({
    name: "NetiA",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
  ;(await cookies()).set({
    name: "NetiC",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
}

export async function deleteCookieForChangeScreenName() {
  logger.info("util->changeScreenName")

  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: "vauth",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
  ;(await cookies()).set({
    name: "lastLogin",
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
}

export async function setS2SIDCookie(s2s_id: string, days: number) {
  const match = s2s_id.match(/[A-Za-z0-9\-]*/)
  if (match) {
    const cookie_expired = Date.now() + 86400000 * (days > 0 ? days : 30)
    const cookieDomain = await getCookieDomain()

    ;(await cookies()).set({
      name: "s2s_id",
      value: match[0],
      path: "/",
      expires: cookie_expired,
      domain: cookieDomain,
    })
  }
}

export async function getS2SIDCookie() {
  return (await cookies()).get("s2s_id") as CookieType
}

const WL_TRACKING_PARAM_KEYS = ["wl_click_id", "origin"] as const

type WlTrackingParamKey = (typeof WL_TRACKING_PARAM_KEYS)[number]
type WlTrackingParams = Partial<Record<WlTrackingParamKey, string>>
const WL_TRACKING_ALLOWED_ORIGINS = new Set(["internal", "external"])
const WL_CLICK_ID_REGEX = /^[a-zA-Z0-9_.\-]+$/ // alphanumeric, underscore, hyphen, period different than s2s_id format

export async function setWlTrackingCookie(params: WlTrackingParams) {
  const wlClickId = params.wl_click_id?.trim()
  const rawOrigin = params.origin?.trim().toLowerCase()
  // Business rule: when origin is omitted, treat it as external.
  const origin = rawOrigin ? rawOrigin : "external"

  // Persist wl_click_id and origin only when wl_click_id is present and valid.
  // origin is optional and defaults to "external".
  if (!wlClickId || !WL_CLICK_ID_REGEX.test(wlClickId)) {
    return
  }
  if (!WL_TRACKING_ALLOWED_ORIGINS.has(origin)) {
    return
  }

  const trackingParams = new URLSearchParams()
  for (const key of WL_TRACKING_PARAM_KEYS) {
    if (key === "origin") {
      trackingParams.set(key, origin)
      continue
    }
    const value = params[key]?.trim()
    if (value) {
      trackingParams.set(key, value)
    }
  }

  const cookieDomain = await getCookieDomain()
  const cookieExpired =
    process.env.ENV === "production" || process.env.ENV === "prod"
      ? COOKIE_EXPIRED_DAYS.THIRTY
      : COOKIE_EXPIRED_DAYS.ONE
  ;(await cookies()).set({
    name: "wlTracking",
    value: encodeURIComponent(trackingParams.toString()),
    path: "/",
    expires: new Date(Date.now() + cookieExpired),
    domain: cookieDomain,
    httpOnly: true,
  })
}

export async function getUserIP() {
  const header = await headers()
  const ip_address = header
    .get("x-forwarded-for")
    ?.split(",")[0]
    .toString()
    .replace("::ffff:", "")
  return ip_address
}

export async function isIPV4(ip_address: string) {
  logger.info("util->isIPV4")
  logger.info(net.isIPv4(ip_address))
  return net.isIPv4(ip_address)
}

export async function isIPV6(ip_address: string) {
  logger.info("util->isIPV6")
  logger.info(net.isIPv6(ip_address))
  return net.isIPv6(ip_address)
}

export async function IPV6to4(ip6: string) {
  function parseIP6(ip6str: string) {
    const str = ip6str.toString()

    // Initialize
    const ar = new Array()
    for (var i = 0; i < 8; i++) ar[i] = 0

    // Check for trivial IPs
    if (str == "::") return ar

    // Parse
    const sar = str.split(":")
    let slen = sar.length
    if (slen > 8) slen = 8
    let j = 0
    i = 0
    for (i = 0; i < slen; i++) {
      // This is a "::", switch to end-run mode
      if (i && sar[i] == "") {
        j = 9 - slen + i
        continue
      }
      ar[j] = parseInt(`0x0${sar[i]}`)
      j++
    }

    return ar
  }

  var ip6parsed = parseIP6(ip6)
  const ip4 = `${ip6parsed[6] >> 8}.${ip6parsed[6] & 0xff}.${
    ip6parsed[7] >> 8
  }.${ip6parsed[7] & 0xff}`
  return ip4
}

export async function fetchWithTimeout(resource: string, options: any) {
  const { timeout = 10000 } = options

  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)

  const response = await fetch(resource, {
    ...options,
    signal: controller.signal,
  })
  clearTimeout(id)

  return response
}

// http://redmine.vc/issues/15775
// set affiPromoCode cooie from promo cookie
export async function setAffiPromoCode() {
  const aff_cookie = (await cookies()).get("promo") as CookieType // { value: "103%3D2SF5S7F3-9103063-211936.1749836419" }
  const aff_promo_code = (await cookies()).get("affPromoCode") as CookieType

  if (aff_cookie?.value) {
    const cookieDomain = await getCookieDomain()
    const promo_cookie = decodeURIComponent(aff_cookie.value).trim().split("=")
    const promo_code = promo_cookie[1].trim().split("-")
    if (promo_code[0] && aff_promo_code?.value !== promo_code[0]) {
      ;(await cookies()).set({
        name: "affPromoCode",
        value: promo_code[0],
        path: "/",
        domain: cookieDomain,
      })
    }
  }
}

export async function setCookie(name: string, value: string) {
  const cookieDomain = await getCookieDomain()
  ;(await cookies()).set({
    name: name,
    value: value,
    path: "/",
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.THIRTY),
    domain: cookieDomain,
  })
}

export async function getCookie(name: string) {
  return (await cookies()).get(name) as CookieType
}

export async function removeCookie(name: string) {
  const cookieDomain = await getCookieDomain()
  ;(await cookies()).set({
    name: name,
    value: "",
    path: "/",
    maxAge: 0,
    domain: cookieDomain,
  })
}

const getCampaignCookieName = () => {
  const campaignName = CAMPAIGN.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")

  return `campaign-${campaignName}-${startDateMS}-${endDateMS}`
}

export async function getCampaignCookie() {
  return (await cookies()).get(getCampaignCookieName()) as CookieType
}

export async function setCampaignCookie(value: string) {
  const cookieDomain = await getCookieDomain()

  ;(await cookies()).set({
    name: getCampaignCookieName(),
    value: value,
    expires: new Date(Date.now() + COOKIE_EXPIRED_DAYS.ONE),
    path: "/",
    domain: cookieDomain,
  })
}

export async function getCookieDomain() {
  const whitelabel = await getSiteDetail()

  // whitelabel site owner can register xxx.yyy.zzz.com for their site domain.
  // we need to get the domain from the hostname
  return whitelabel?.site?.hostname || process.env.COOKIE_DOMAIN
}

// http://redmine.vc/issues/16430
export async function setPWAHideCookie() {
  const cookieDomain = await getCookieDomain()
  const fourteendays = COOKIE_EXPIRED_DAYS.ONE * 14
  ;(await cookies()).set({
    name: "pwaHide",
    value: "true",
    path: "/",
    expires: new Date(Date.now() + fourteendays),
    domain: cookieDomain,
  })
}

export async function getPWAHideCookie() {
  return (await cookies()).get("pwaHide") as CookieType
}
