/* eslint-disable @next/next/no-img-element */

import { memo } from "react"
import { DAYS_IN_NEWBIE, DAYS_IN_SUPER_NEWBIE } from "@/app/conf/config"

type IconsProps = {
  days_logged_in?: number
  active_days?: number
  categories?: string | Array<string | number>
  site_id?: string | number
  voicechat_on?: boolean
}

export type NewbieIconType = "super-newbie" | "newbie" | null

const OLD_MOBILE_SITE_URL = process.env.NEXT_PUBLIC_OLD_MOBILE_SITE_URL

const normalizeCategories = (categories?: string | Array<string | number>) => {
  if (!categories) return []
  if (Array.isArray(categories)) {
    return categories.map((item) => String(item))
  }
  return [categories]
}

const hasCategory = (categories: string[], id: number) => {
  const idString = String(id)
  return categories.some((category) => category.includes(idString))
}

const hasSiteId = (siteId: IconsProps["site_id"], id: string) => {
  if (siteId === null || siteId === undefined) return false
  return String(siteId) === id
}

export const getNewbieIconType = ({
  days_logged_in,
  active_days,
}: Pick<IconsProps, "days_logged_in" | "active_days">): NewbieIconType => {
  const showSuperNewbie =
    typeof days_logged_in === "number" &&
    days_logged_in > 0 &&
    days_logged_in <= DAYS_IN_SUPER_NEWBIE

  if (showSuperNewbie) return "super-newbie"

  const showNewbie =
    typeof active_days === "number" &&
    active_days > 0 &&
    active_days <= DAYS_IN_NEWBIE

  return showNewbie ? "newbie" : null
}

export const displayIcons = (
  days_logged_in: number,
  active_days: number,
  categories: string[],
  site_id: string,
  voicechat_on: boolean,
): boolean => {
  const categoryList = normalizeCategories(categories)
  const newbieIconType = getNewbieIconType({ days_logged_in, active_days })

  const hasVisibleIcon =
    newbieIconType ||
    hasCategory(categoryList, 3801) ||
    hasCategory(categoryList, 3401) ||
    hasCategory(categoryList, 3406) ||
    hasCategory(categoryList, 3411) ||
    hasCategory(categoryList, 3408) ||
    hasCategory(categoryList, 3418) ||
    hasCategory(categoryList, 4701) ||
    hasCategory(categoryList, 10001) ||
    hasSiteId(site_id, "1015561") ||
    hasSiteId(site_id, "1000050") ||
    hasCategory(categoryList, 4702) ||
    hasCategory(categoryList, 4703) ||
    voicechat_on
  if (!hasVisibleIcon) {
    return false
  }

  return true
}

export default memo(function Icons({
  days_logged_in,
  active_days,
  categories,
  site_id,
  voicechat_on,
}: IconsProps) {
  const categoryList = normalizeCategories(categories)
  const newbieIconType = getNewbieIconType({ days_logged_in, active_days })

  return (
    <>
      {newbieIconType === "super-newbie" ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_fg4Final.gif`}
          alt="super-newbie-icon"
        />
      ) : newbieIconType === "newbie" ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_new_girl.gif`}
          alt="newbie-icon"
        />
      ) : null}

      {hasCategory(categoryList, 3801) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_face.gif`}
          alt="face-icon"
        />
      ) : null}
      {hasCategory(categoryList, 3401) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_sound.gif`}
          alt="sound-icon"
        />
      ) : null}
      {hasCategory(categoryList, 3406) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_single_toy.gif`}
          alt="single-toy-icon"
        />
      ) : null}
      {hasCategory(categoryList, 3411) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_double_toy.gif`}
          alt="double-toy-icon"
        />
      ) : null}
      {hasCategory(categoryList, 3408) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_lesbiancouple.gif`}
          alt="lesbiancouple-icon"
        />
      ) : null}
      {hasCategory(categoryList, 3418) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/icon_tripple_toy.gif`}
          alt="tripple-toy-icon"
        />
      ) : null}
      {hasCategory(categoryList, 4701) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/japanese.gif`}
          alt="japanese-icon"
        />
      ) : null}
      {hasCategory(categoryList, 10001) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/longTimeNoSee.gif`}
          alt="longTimeNoSee-icon"
        />
      ) : null}
      {hasSiteId(site_id, "1015561") ||
      hasSiteId(site_id, "1000050") ||
      hasCategory(categoryList, 4702) ||
      hasCategory(categoryList, 4703) ? (
        <img
          src={`${OLD_MOBILE_SITE_URL}/img/icons/earth.gif`}
          alt="earth-icon"
        />
      ) : null}
      {voicechat_on ? (
        <img src="/img/icon-voice-chat.png" alt="voice-chat-icon" />
      ) : null}
    </>
  )
})
