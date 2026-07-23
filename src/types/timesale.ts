import type { UserType } from "@/types/user"

export type TimesaleType = {
  user_id?: number
  seen_date?: Date
  duration?: number
  goods_set_id?: number
  goods_id?: number
  timesale_id?: number
  end_date?: Date
  cutoff_time?: Date
  before_cutoff?: number
  expire_date?: Date
  curr_date?: Date
  expire_vs_curr?: number
  target_loc?: number
  used?: number
  tsmenu?: any
}

export type TimesaleGoodsType = {
  goods_set_id?: number
  name?: string
  goods_id?: number
  device_type?: number
  price_number?: number
  price?: number
  points?: number
  org_goods_id?: number
  org_price?: number
  org_points?: number
  goods_status?: number
  date_created?: Date
  date_modified?: Date
}

export type ActiveTimesaleResponse = {
  showTimeSales: number
  loginUser: UserType | null
  timesale: TimesaleType | null
  timesaleGoods: TimesaleGoodsType[]
  isDxPlusActive: boolean
}
