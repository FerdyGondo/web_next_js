"use client"

import { SITE_ID } from "@/app/conf/siteId"

// call unified api to update issue time in vauth cookie
export const callUnifiedApi = async (
  performerName: string,
  whitelabel: any,
) => {
  const siteID = whitelabel?.site?.whitelabel
    ? whitelabel?.site?.d2_site_id
    : SITE_ID["jp"]
  const host = window.location.origin
  const url = `${host}/unifiedApi/${performerName}/${siteID}/false`
  console.log("== callUnifiedApi ==")
  console.log(url)

  const response = await fetch(url, {
    method: "POST",
    credentials: "include",
  })

  // we don't care about the return this time, so just return the response
  return response.json()
}
