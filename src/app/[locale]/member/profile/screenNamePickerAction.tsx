"use server"

import { updateLoginDate } from "@/app/lib/auth"
import {
  setVauthCookie,
  setLastLoginCookie,
  deleteCookieForChangeScreenName,
} from "@/app/lib/util"

// change screenName
export async function changeScreenName(
  screenName: string,
  master_user_id: number,
) {
  await deleteCookieForChangeScreenName()

  const user = await updateLoginDate(screenName, master_user_id)

  if (user) {
    // bake cookies
    await setVauthCookie(user)
    await setLastLoginCookie()
  }
}

// add new screenName via d2p api
export async function addNewScreenName(screenName: string) {}
