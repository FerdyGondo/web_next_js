import { DXPLUS_PROMO_GOODS_SET_ID } from "@/app/conf/timesale"

const HALF_OFF_GOODS_SET_IDS = [11, 40, 50, 51]
const TEN_PERCENT_GOODS_SET_IDS = [41, 43, 44, 45]
const BONUS_GOODS_SET_IDS = [46, 47, 48]

export function isDxPlusTimesale(goodsSetId?: number) {
  return goodsSetId != null && goodsSetId >= DXPLUS_PROMO_GOODS_SET_ID
}

export function isBonusTimesale(goodsSetId?: number) {
  return goodsSetId != null && BONUS_GOODS_SET_IDS.includes(goodsSetId)
}

export function getTimesaleDiscountLabel(goodsSetId?: number) {
  if (goodsSetId != null && HALF_OFF_GOODS_SET_IDS.includes(goodsSetId)) {
    return "half"
  }

  if (goodsSetId === 42) {
    return "10doller"
  }

  if (goodsSetId != null && TEN_PERCENT_GOODS_SET_IDS.includes(goodsSetId)) {
    return "10percent"
  }

  if (isBonusTimesale(goodsSetId)) {
    return "bonus"
  }

  return goodsSetId === 49 ? "20percent" : "default"
}
