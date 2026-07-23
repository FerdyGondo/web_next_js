import { UserType } from "./user"

export type JoinGoodsType = {
  goods_id?: number
  package_id: number
  price: number
  points: number
  goods_type?: number
  bonus: number
}

export type MemberPurchaseType = {
  point: number
  price: number
  package_id: number
  goods_id: number
  base_pt?: number
  onSale?: boolean
}

export type PromoCodeType = {
  promo_code: PromoCodeObjectType
}

export type PromoCodeObjectType = {
  discount_type: number
  discount_amount: number
  expires: string
  promo_code: string
}

export type PromoDataType = {
  available_promo: AvailablePromoType[]
  available_promo_count: number
}

export type AvailablePromoType = {
  available_count: number
  discount_amount: number
  expire_date: string
  for_site: number
  promo_code: string
  promo_code_type: number
  sort_time: number
  discount_type?: number
  for_package?: []
  not_for_package?: []
}

export type PurchaseParamType = {
  loginUser: UserType
  promoData?: AvailablePromoType
  memberPurchase: MemberPurchaseType
}

export type BillingPurchaseResponseType = {
  success: boolean
  error: []
  errorCode: number
}
