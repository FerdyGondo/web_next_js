import { REGULAR_VIEWER, VIP_VIEWER, MILEAGE_RATE } from "@/app/conf/config"

export const mileageCalc = (
  mileage: number,
  user_type: number,
  rate: number = 0,
) => {
  if (mileage > 99 && mileage < 10000000 && Number.isInteger(mileage)) {
    let bonus = 0

    // RM6037
    // RM6384
    // RM12285 Mileage exchange bonus update
    if (user_type === REGULAR_VIEWER || user_type === VIP_VIEWER) {
      if (mileage >= 500 && mileage < 1000) {
        bonus = Math.floor(mileage / 500)
      } else if (mileage >= 1000) {
        var bonus_count = Math.floor(mileage / 1000)
        if (bonus_count > 0) {
          bonus = bonus_count * 5
        }
      }
    }

    if (!rate) {
      const rateUserType = `toPoint${user_type}` as keyof Object
      rate = MILEAGE_RATE[rateUserType]
    }

    let pt_count = mileage * (rate || MILEAGE_RATE.toPoint)
    //RM6037
    if (bonus > 0) {
      pt_count += bonus
    }

    pt_count = Number(pt_count.toFixed(2))

    return pt_count
  } else {
    return 0
  }
}
