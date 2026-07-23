import TimesaleModel from "@/app/model/timesaleModel"
import { isDxPlusTimesale } from "@/app/lib/timesale"
import { TimesaleType } from "@/types/timesale"

export type VisibleTimesaleResult = {
  showTimeSales: number
  timesale: TimesaleType | null
}

export async function getVisibleTimesale(
  masterUserId: number,
  whitelabel?: any,
): Promise<VisibleTimesaleResult> {
  const timesaleModel = new TimesaleModel()
  const timesale = (await timesaleModel.checkTimeSale(
    masterUserId,
  )) as TimesaleType

  if (!timesale || Object.keys(timesale).length === 0) {
    return {
      showTimeSales: 0,
      timesale: null,
    }
  }

  if (whitelabel?.site?.whitelabel && isDxPlusTimesale(timesale.goods_set_id)) {
    return {
      showTimeSales: 0,
      timesale,
    }
  }

  if (timesale.target_loc === 2) {
    return {
      showTimeSales: 0,
      timesale,
    }
  }

  if (!timesale.expire_vs_curr || timesale.goods_id) {
    return {
      showTimeSales: 0,
      timesale,
    }
  }

  if (!timesale.seen_date && timesale.before_cutoff !== 1) {
    return {
      showTimeSales: 0,
      timesale,
    }
  }

  if (!timesale.seen_date) {
    await timesaleModel.updateTimeSale(masterUserId)
  }

  return {
    showTimeSales: timesale.timesale_id || 1,
    timesale,
  }
}
