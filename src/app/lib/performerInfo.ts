import { DAYS_IN_SUPER_NEWBIE, DAYS_IN_NEWBIE } from "@/app/conf/config"
import {
  EMPTY,
  BREAST_CUP,
  LIVING_AREA,
  OCCUPATION,
  LANGUAGE,
} from "@/app/conf/userInfo"

type PerformerInfo = Record<string, any>

export function normalizePerformerInfo(performerInfo: PerformerInfo) {
  if (!performerInfo || Object.keys(performerInfo).length === 0) {
    return performerInfo
  }

  const categories = performerInfo.categories || ""
  const days_logged_in = performerInfo.days_logged_in || 0
  const active_days = performerInfo.active_days || 0

  return {
    ...performerInfo,
    age: getAge(performerInfo.age),
    star_rating: getStarRating(categories),
    super_newbie: getSuperNewbie(categories, days_logged_in),
    newbie: getNewbie(categories, active_days),
    breast_cup: getBreastCup(categories),
    living_area: getLivingArea(categories),
    occupation: getOccupation(categories),
    introduction: filterOutString(performerInfo.introduction || ""),
    languages: getLanguage(categories),
  }
}

const getStarRating = (categories: string) => {
  if (!categories) return 0
  if (categories.includes("9801")) {
    return 1
  } else if (categories.includes("9802")) {
    return 2
  } else if (categories.includes("9803")) {
    return 2
  } else if (categories.includes("9804")) {
    return 3
  } else if (categories.includes("9805")) {
    return 3
  }
  return 0
}

const getAge = (age: number) => {
  if (age >= 1 && age <= 98) {
    return age
  }
  return 0
}

const getSuperNewbie = (categories: string, days_logged_in: number) => {
  if (
    (days_logged_in <= DAYS_IN_SUPER_NEWBIE || categories.includes("9923")) &&
    categories.includes("9922") === false
  ) {
    return 1
  }
  return 0
}

const getNewbie = (categories: string, active_days: number) => {
  if (
    (active_days <= DAYS_IN_NEWBIE || categories.includes("9921")) &&
    categories.includes("9920") === false
  ) {
    return 1
  }
  return 0
}

const getBreastCup = (categories: string) => {
  const category = Object.keys(BREAST_CUP)
  const result = category.filter((e) => categories.includes(e as any))
  return result.length > 0 ? BREAST_CUP[result[0]] : EMPTY
}

const getLivingArea = (categories: string) => {
  const category = Object.keys(LIVING_AREA)
  const result = category.filter((e) => categories.includes(e as any))
  return result.length > 0 ? LIVING_AREA[result[0]] : EMPTY
}

const getOccupation = (categories: string) => {
  const category = Object.keys(OCCUPATION)
  const result = category.filter((e) => categories.includes(e as any))
  return result.length > 0 ? OCCUPATION[result[0]] : EMPTY
}

const getLanguage = (categories: string) => {
  const category = Object.keys(LANGUAGE)
  const result = { ja: "", en: "" }
  category.forEach((id) => {
    if (categories.includes(id as any)) {
      result.ja +=
        result.ja === "" ? `${LANGUAGE[id].ja} ` : `, ${LANGUAGE[id].ja} `
      result.en +=
        result.en === "" ? `${LANGUAGE[id].en} ` : `, ${LANGUAGE[id].en} `
    }
  })
  return result
}

const filterOutString = (introduction: string) => {
  return introduction.replace(
    /XMLHttpRequest\(\)|this.onmouseover\(\)|\.onload|function\(\)|eval\(\)|open\(\)|send\(\)|remove\(\)|GET|POST|ungato\.moe/g,
    "",
  )
}
