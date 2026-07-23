import { FilterStateType } from "@/types/filterSearch"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import { DAYS_IN_SUPER_NEWBIE, DAYS_IN_NEWBIE } from "@/app/conf/config"
import {
  PERFORMER_VOICECHAT_PC_RATE_ID,
  PERFORMER_VOICECHAT_MOBILE_RATE_ID,
} from "@/app/conf/rateId"
import { sortByPopular } from "@/app/lib/sortPerformers"

export const filterSearch = (
  filters: FilterStateType,
  originalData: OnlinePerformerType[],
) => {
  console.log("filteredActiveSessions")
  console.log(filters)
  console.log(originalData)

  // check filters has key = true to go through the onlinePerformer
  // if all key = false, we don't need to filter
  if (filterCheck(filters) === 0) return originalData

  const filterResult = originalData.filter((val: OnlinePerformerType) => {
    console.log(val)
    let find = false

    if (filters.newPerformer) {
      if (
        val.days_logged_in < DAYS_IN_SUPER_NEWBIE ||
        val.active_days < DAYS_IN_NEWBIE
      ) {
        find = true
        return val
      }
    }

    if (filters.starPerformer) {
      if (
        val?.categories?.includes("9801") ||
        val?.categories?.includes("9802") ||
        val?.categories?.includes("9803") ||
        val?.categories?.includes("9804") ||
        val?.categories?.includes("9805")
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.popular) {
      if (val?.fav_count_3day != null) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.couponOk) {
      if (val?.categories?.includes("9902") && val?.freechat_mode === 0) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.hasToy) {
      if (
        val?.categories?.includes("3406") ||
        val?.categories?.includes("3411")
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.milf) {
      if (val?.categories?.includes("1506")) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.standby) {
      if (val?.session_type === 110) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.eighteen) {
      if (val?.age >= 18 && val?.age <= 25) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.twentysix) {
      if (val?.age >= 26 && val?.age <= 35) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.thirtysix) {
      if (val?.age >= 36 && val?.age < 99) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.cup1) {
      if (
        val?.categories?.includes("5020") ||
        val?.categories?.includes("5022")
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.cup2) {
      if (
        val?.categories?.includes("5024") ||
        val?.categories?.includes("5026")
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.cup3) {
      if (
        val?.categories?.includes("5028") ||
        val?.categories?.includes("5030") ||
        val?.categories?.includes("5032")
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.voicechat) {
      if (
        val?.rate_id === PERFORMER_VOICECHAT_PC_RATE_ID ||
        val?.rate_id === PERFORMER_VOICECHAT_MOBILE_RATE_ID
      ) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.comeback) {
      if (val?.categories?.includes("10001")) {
        if (!find) {
          find = true
          return val
        }
      }
    }

    if (filters.hotDeals) {
      console.log("hotDeals")
      console.log(val)
      if (val.hotDeals) {
        return val
      }
    }
  })

  if (filters.popular) sortByPopular(filterResult)

  console.log(filterResult)
  return filterResult
}

export const filterCheck = (filters: FilterStateType) => {
  const result = Object.keys(filters).filter((key) => {
    if (filters[key as keyof typeof filters]) {
      return true
    }
  })

  return result.length
}
