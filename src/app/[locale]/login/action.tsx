"use server"

import { authenticate } from "@/app/lib/auth"
import UserModel from "@/app/model/userModel"
import { updateLoginDate } from "@/app/lib/auth"
import { AuthResponse } from "@/types/auth"
import { logger } from "@/app/lib/logger"
import jwt from "jsonwebtoken"
import {
  setVauthCookie,
  setLastLoginCookie,
  setNetiA,
  refreshToken,
} from "@/app/lib/util"

type Credentials = {
  email: string
  password: string
}

export async function login(data: Credentials): Promise<AuthResponse> {
  try {
    // call auth.d2pass.com/api/v1/auth/login
    const response = await authenticate(data)

    return response
  } catch (error) {
    console.error(error)

    return {
      message: "Login failed",
      status: "fail",
      token: "",
      userId: undefined,
      tags: [],
    }
  }
}

// http://redmine.vc/issues/16545
// use fetch api instead of getScreenNames
// so this is not used anymore
export async function getScreenNames(master_user_id: number) {
  const userModel = new UserModel()
  const screenNames = await userModel.getScreenNames(master_user_id)

  return screenNames
}

// update vc_user table
// bake vauth, last_login, netiA
export async function finalizeUserAuthentication(
  token: string,
  screenName: string,
  master_user_id: number,
) {
  // update vc_user table
  const user = await updateLoginDate(screenName, master_user_id)

  if (user) {
    // bake cookies
    // vauth, lastLogin, netiA, token
    await setVauthCookie(user)
    await setLastLoginCookie()
    await setNetiA(token)
    // refresh token and set token cookie
    await refreshToken(token)
  }

  return token
}

export async function loginWithToken(token: string) {
  let decodeToken: any
  try {
    decodeToken = jwt.verify(token, process.env.NEXTAUTH_SECRET as string, {
      ignoreExpiration: true,
    }) as any
  } catch (error) {
    logger.warn("login->action->loginWithToken invalid token", error)
    return false
  }

  const nowSeconds = Math.floor(Date.now() / 1000)
  if (!decodeToken?.exp || decodeToken.exp < nowSeconds) {
    logger.info("login->action->loginWithToken token expired")
    return false
  }

  logger.info("login->action->loginWithToken")
  console.log(decodeToken)

  /* decodeToken = {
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
      }*/

  // check user is exists in vc_user table
  const user = await new UserModel().getUserByMasterID(decodeToken.uid)
  if (user && Object.keys(user).length > 0) {
    const result = await finalizeUserAuthentication(token, "", decodeToken.uid)
    if (result) return true //redirect({ href: `/home`, locale })
  }

  return false
}
