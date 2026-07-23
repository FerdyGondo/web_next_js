import { getCookie, removeCookie } from "@/app/lib/util"
import { SITE_ID } from "@/app/conf/siteId"
import { getSiteDetail } from "@/app/lib/whitelabel"
import {
  FREE_JOIN_PACKAGE_ID_JA,
  FREE_JOIN_PACKAGE_ID_NON_JA,
} from "@/app/conf/purchasePlan"

const appendWlTrackingParams = async (url: string): Promise<string> => {
  const trackingCookie = await getCookie("wlTracking")
  if (!trackingCookie?.value) {
    return url
  }

  try {
    const trackingParams = new URLSearchParams(
      decodeURIComponent(trackingCookie.value),
    )

    const wlClickId = trackingParams.get("wl_click_id")
    const origin = trackingParams.get("origin")
    if (!wlClickId || !origin) {
      return url
    }

    const encodedParams = new URLSearchParams({
      wl_click_id: wlClickId,
      origin: origin,
    }).toString()

    const delimiter = url.includes("?") ? "&" : "?"
    return `${url}${delimiter}${encodedParams}`
  } catch (error) {
    console.error("appendWlTrackingParams->error", error)
    return url
  }
}

export const purchaseJoinGa = (eCategory: string, eValue: number) => {
  let eLabel = eValue == 0 ? "free" : eValue

  console.log(
    "purchaseJoinGa EA=" + eCategory + " : EL=" + eLabel + " : EV=" + eValue,
  )
  // ga('send', { 'hitType': 'event', 'eventCategory': eCategory, 'eventAction': 'button_click', 'eventLabel': eLabel, 'eventValue': eValue, 'nonInteraction': true });
}

export const openD2Pshooter = async (
  package_id: number,
  lang?: string,
  newWindow?: Window | null,
): Promise<void> => {
  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    openWLJoinForm(whitelabel, package_id, lang, newWindow)
    return
  }

  const from_site_id = SITE_ID["d2" as keyof typeof SITE_ID]
  const d2p_url = process.env.NEXT_PUBLIC_D2P_URL //stg URL

  if (lang === "ja") lang = "jp"
  let shooter_url =
    d2p_url +
    "/shooter?package_id=" +
    package_id +
    "&lang=" +
    lang +
    "&from_site_id=" +
    from_site_id +
    "&source_page=1&do_confirm=1"

  console.log("openD2Pshooter shooter_url", shooter_url)

  const s2s_id = await getCookie("s2s_id")
  if (s2s_id?.value) {
    shooter_url += "&s2s_id=" + s2s_id.value
  }

  const affPromoCode = await getCookie("affPromoCode")
  if (affPromoCode?.value) {
    shooter_url += "&affi_promo=" + affPromoCode.value
  }

  console.log(shooter_url)
  if (newWindow) {
    newWindow.location.href = shooter_url
  } else {
    window.open(
      shooter_url,
      "d2p",
      "toolbar=yes,scrollbars=yes,location=yes,menubar=yes,resizable=yes",
    )
  }
}

export const getD2PshooterUrl = async (
  package_id: number,
  lang?: string,
): Promise<string> => {
  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    const url = await getWLJoinFormUrl(whitelabel, package_id, lang)
    return url
  }

  const from_site_id = SITE_ID["d2" as keyof typeof SITE_ID]
  const d2p_url = process.env.NEXT_PUBLIC_D2P_URL //stg URL

  if (lang === "ja") lang = "jp"
  let shooter_url =
    d2p_url +
    "/shooter?package_id=" +
    package_id +
    "&lang=" +
    lang +
    "&from_site_id=" +
    from_site_id +
    "&source_page=1&do_confirm=1"

  console.log("openD2Pshooter shooter_url", shooter_url)

  const s2s_id = await getCookie("s2s_id")
  if (s2s_id?.value) {
    shooter_url += "&s2s_id=" + s2s_id.value
  }

  const affPromoCode = await getCookie("affPromoCode")
  if (affPromoCode?.value) {
    shooter_url += "&affi_promo=" + affPromoCode.value
  }

  console.log(shooter_url)
  return shooter_url
}

//Jira 219 dxplus purchase shooter
export const openPurchasePage = (packageID: number, lang: string) => {
  const secure2_url = process.env.NEXT_PUBLIC_D2P_URL
  const GTM = process.env.GATAG
  let shooter_url =
    secure2_url +
    "/shooter?package_id=" +
    packageID +
    "&gtm=" +
    GTM +
    "&NetiFL=1&from_site_id=" +
    SITE_ID["d2"] +
    "&source_page=18" +
    "&lang=" +
    (lang === "ja" ? "jp" : lang)

  console.log(shooter_url)
  window.open(
    shooter_url,
    "d2p",
    "toolbar=yes,scrollbars=yes,location=yes,menubar=yes,resizable=yes",
  )
}

export const getPurchasePageUrl = (packageID: number, lang: string) => {
  const secure2_url = process.env.NEXT_PUBLIC_D2P_URL
  const GTM = process.env.NEXT_PUBLIC_GATAG
  let shooter_url =
    secure2_url +
    "/shooter?package_id=" +
    packageID +
    "&gtm=" +
    GTM +
    "&NetiFL=1&from_site_id=" +
    SITE_ID["d2"] +
    "&source_page=18" +
    "&lang=" +
    (lang === "ja" ? "jp" : lang)

  console.log(shooter_url)
  return shooter_url
}

// open free join form
export const openFreeJoinForm = async (
  lang?: string,
  newWindow?: Window | null,
  referralPromoCode?: string,
  performerName?: string,
): Promise<void> => {
  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    openWLJoinForm(
      whitelabel,
      whitelabel?.site?.package_id,
      lang,
      newWindow,
      referralPromoCode,
      performerName,
    )
    return
  }

  const package_id =
    lang === "ja" ? FREE_JOIN_PACKAGE_ID_JA : FREE_JOIN_PACKAGE_ID_NON_JA
  const from_site_id = SITE_ID["d2" as keyof typeof SITE_ID]
  const join_url = process.env.NEXT_PUBLIC_D2P_URL
  const pathname = typeof window !== "undefined" ? window.location.pathname : ""
  const pathSegments = pathname.split("/").filter(Boolean)
  const source_page =
    pathSegments[0] === "preview" || pathSegments[1] === "preview" ? 23 : 1

  if (lang === "ja") lang = "jp"
  else lang = "en"
  let shooter_url =
    join_url +
    "/shooter?package_id=" +
    package_id +
    "&lang=" +
    lang +
    "&from_site_id=" +
    from_site_id +
    "&source_page=" +
    source_page +
    "&do_confirm=1"

  console.log("openFreeJoinForm form url", shooter_url)

  const s2s_id = await getCookie("s2s_id")
  if (s2s_id?.value) {
    shooter_url += "&s2s_id=" + s2s_id.value
  }

  if (referralPromoCode) {
    shooter_url += "&affi_promo=" + referralPromoCode
  } else {
    const affPromoCode = await getCookie("affPromoCode")
    if (affPromoCode?.value) {
      shooter_url += "&affi_promo=" + affPromoCode.value
    }
  }

  if (performerName) {
    shooter_url += "&performer_id=" + performerName
  }

  console.log(shooter_url)
  if (newWindow) {
    newWindow.location.href = shooter_url
  } else {
    window.open(
      shooter_url,
      "d2p",
      "toolbar=yes,scrollbars=yes,location=yes,menubar=yes,resizable=yes",
    )
  }
}

export const getFreeJoinFormUrl = async (lang?: string): Promise<string> => {
  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  if (whitelabel?.site?.whitelabel) {
    const url = await getWLJoinFormUrl(
      whitelabel,
      whitelabel?.site?.package_id,
      lang,
    )
    return url
  }

  const package_id =
    lang === "ja" ? FREE_JOIN_PACKAGE_ID_JA : FREE_JOIN_PACKAGE_ID_NON_JA
  const from_site_id = SITE_ID["d2" as keyof typeof SITE_ID]
  const join_url = process.env.NEXT_PUBLIC_D2P_URL
  const pathname = typeof window !== "undefined" ? window.location.pathname : ""
  const pathSegments = pathname.split("/").filter(Boolean)
  const source_page =
    pathSegments[0] === "preview" || pathSegments[1] === "preview" ? 23 : 1

  if (lang === "ja") lang = "jp"
  else lang = "en"
  let shooter_url =
    join_url +
    "/shooter?package_id=" +
    package_id +
    "&lang=" +
    lang +
    "&from_site_id=" +
    from_site_id +
    "&source_page=" +
    source_page +
    "&do_confirm=1"

  console.log("openFreeJoinForm form url", shooter_url)

  const s2s_id = await getCookie("s2s_id")
  if (s2s_id?.value) {
    shooter_url += "&s2s_id=" + s2s_id.value
  }

  const affPromoCode = await getCookie("affPromoCode")
  if (affPromoCode?.value) {
    shooter_url += "&affi_promo=" + affPromoCode.value
  }

  console.log(shooter_url)
  return shooter_url
}

const openWLJoinForm = async (
  whitelabel: any,
  package_id: number,
  lang?: string,
  newWindow?: Window | null,
  referralPromoCode?: string,
  performerName?: string,
) => {
  const packageID = package_id ? package_id : whitelabel?.site?.package_id
  let shooter_url =
    process.env.NEXT_PUBLIC_WL_FREE_JOIN_URL +
    (lang === "ja" ? "ja" : "en") +
    "/purchase/" +
    packageID

  if (referralPromoCode) {
    shooter_url += "?affi_promo=" + referralPromoCode
  } else {
    const affPromoCode = await getCookie("affPromoCode")
    if (affPromoCode?.value) {
      shooter_url += "?affi_promo=" + affPromoCode.value
    }
  }

  if (performerName) {
    shooter_url += "&performer_id=" + performerName
  }
  shooter_url = await appendWlTrackingParams(shooter_url)

  console.log(shooter_url)
  if (newWindow) {
    newWindow.location.href = shooter_url
  } else {
    window.open(
      shooter_url,
      "d2p",
      "toolbar=yes,scrollbars=yes,location=yes,menubar=yes,resizable=yes",
    )
  }
}

const getWLJoinFormUrl = async (
  whitelabel: any,
  package_id: number,
  lang?: string,
) => {
  const packageID = package_id ? package_id : whitelabel?.site?.package_id
  let shooter_url =
    process.env.NEXT_PUBLIC_WL_FREE_JOIN_URL +
    (lang === "ja" ? "ja" : "en") +
    "/purchase/" +
    packageID

  const affPromoCode = await getCookie("affPromoCode")
  if (affPromoCode?.value) {
    shooter_url += "?affi_promo=" + affPromoCode.value
  }
  shooter_url = await appendWlTrackingParams(shooter_url)

  console.log(shooter_url)
  return shooter_url
}
