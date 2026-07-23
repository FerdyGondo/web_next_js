"use server"

import { cookies, headers } from "next/headers"
import { getLocale } from "next-intl/server"
import { redirect } from "@/app/lib/navigation"
import { parseVauth, getLastLoginCookie } from "@/app/lib/util"
import { CookieType } from "@/types/cookie"
import { PERFORMER, AUTH_TIMEOUT } from "@/app/conf/config"
import { logger } from "./logger"
import { AuthResponse } from "@/types/auth"
import { getUserIP } from "./util"
import UserModel from "@/app/model/userModel"
import UserStatisticsDAO from "@/app/dao/userStatisticsDAO"
import UserDAO from "@/app/dao/userDAO"
import { VCTPIMAGES } from "@/app/conf/vctpImages"

export async function getUser(forceLogin: boolean = false) {
  const vauthCookie = (await cookies()).get("vauth") as CookieType | any
  const netiA = (await cookies()).get("NetiA") as CookieType | any
  const locale = await getLocale()

  if (vauthCookie?.value && netiA?.value) {
    const vauth = await parseVauth(vauthCookie?.value as string)
    if (vauth) {
      if (vauth.user_type === PERFORMER) {
        logger.error("util->lgetUser->user_type=220")
        logger.error(vauth)
        redirect({ href: "/performer", locale })
      }

      const lastLoginCookie = await getLastLoginCookie()
      if (!lastLoginCookie) {
        await updateLoginDate(vauth.user_name, vauth.master_user_id)
      }

      return vauth
    }
  }

  if (forceLogin) {
    const localeObj = (await cookies()).get("NEXT_LOCALE") as CookieType | any
    const headersList = await headers()
    const redirectURL = `${
      process.env.NEXT_PUBLIC_MOBILE_SITE_URL
    }${headersList.get("x-pathname")}`

    // new auth.d2pass.com/login
    redirect({ href: `/login?redirect=${redirectURL}`, locale })

    // old d2p clp
    //redirect(
    //  localeObj?.value === "ja"
    //    ? `${process.env.NEXT_PUBLIC_LOGIN_URL}${redirectURL}`
    //   : `${process.env.NEXT_PUBLIC_EN_LOGIN_URL}${redirectURL}`,
    //)
  }

  return {}
}

/**
 * Authenticate user
 * @param credentials
 * @returns
 *
 * http://gitlab.ops/pss/d2pass/auth/-/tree/main#apiv1authlogin-sample-requestresponse
 */
export async function authenticate(credentials: {
  email: string
  password: string
}): Promise<AuthResponse> {
  logger.info("auth->authenticate")
  logger.info(credentials)

  const { email, password } = credentials
  const headersList = await headers()
  const ip = await getUserIP()
  const ua = headersList.get("user-agent") || "unknown"
  const acceptLanguage = headersList.get("accept-language") || "en-US"
  const contentLanguage = headersList.get("content-language") || "en-US"

  const params = {
    username: email,
    password,
    ip,
    site_domain: "www.dxlive.com",
    session_id: "vc_" + new Date().getTime(),
    user_agent: ua,
    accept_language: acceptLanguage,
    content_language: contentLanguage,
  }

  // auth api: http://auth.d2p/login
  const authUrl = `${process.env.NEXT_PUBLIC_AUTH_API}/login`

  const response = await fetch(authUrl, {
    method: "POST",
    body: JSON.stringify(params),
    headers: {
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(AUTH_TIMEOUT),
  })

  const data = (await response.json()) as AuthResponse

  /*
  data = {
    uid: 36118371, <- master_user_id
    tags: [
      'd2p',          'd_dx',
      'dx',           'dx_208',
      'dx_view',      'n_2sa',
      'n_ccpr_n_all', 'n_dx_all',
      'n_dx_d2p',     'n_dx_view',
      'n_law_view',   'n_skr_view'
    ],
    iat: 1698957625,
    exp: 1698979225
    }
  */

  return data
}

export async function updateLoginDate(sn: string, master_user_id: number) {
  if (master_user_id) {
    let user = await new UserModel().getUserByMasterID(master_user_id, sn)
    const locale = await getLocale()
    logger.info(`auth->getUser`)
    logger.info(user)

    if (Object.keys(user).length > 0) {
      const userDAO = new UserDAO("MASTER")
      if (user.suspend_status === 1) {
        // http://redmine.vc/issues/6859
        // redirect to suspend page
        logger.error("util->loginWithToken->suspension")
        logger.error(user)
        if (VCTPIMAGES.includes(user.site_id)) {
          redirect({ href: `/suspension?site_id=${user.site_id}`, locale })
        } else {
          redirect({ href: "/suspension", locale })
        }
      }

      if (user.user_type === 210) {
        // we check if user is performer in lgetUser
        //logger.error("util->loginWithToken->user_type=220")
        //logger.error(user)
        //redirect("/performer")
      }

      // http://redmine.vc/issues/16481
      // mysql2 return null if the data is not set or "0000-00-00 00:00:00"
      if (
        user.date_first_login === "0000-00-00 00:00:00" ||
        user.date_first_login === null
      ) {
        await userDAO.update(
          { user_id: user.user_id },
          {
            date_modified: "now()",
            first_site_login: "now()",
            date_first_login: "now()",
            date_last_login: "now()",
          },
        )
      } else {
        await userDAO.update(
          { user_id: user.user_id },
          { date_modified: "now()", date_last_login: "now()" },
        )
      }

      const userStatisticsDAO = new UserStatisticsDAO("POINT_MASTER")
      userStatisticsDAO.updateLogin(user.master_user_id)

      const header = await headers()
      const ip_address = header
        .get("x-forwarded-for")
        ?.split(",")[0]
        .toString()
        .replace("::ffff:", "")
      user = { ...user, ip_address: ip_address }
      if (ip_address !== undefined) {
        userDAO.update(
          { user_id: user.user_id },
          { ip_address: ip_address, date_modified: "now()" },
        )
      }
      return user
    }
    return {}
  }

  return {}
}
