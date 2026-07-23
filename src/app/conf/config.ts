export const TIMEZONE: string = "Asia/Tokyo" //"Japan"
export const GMT_TIMEZONE: string = "GMT"
export const LA_TIMEZONE: string = "America/Los_Angeles"

export const REGULAR_VIEWER: number = 205
export const VIP_VIEWER: number = 206
export const FREE_VIEWER: number = 207
export const PROMO_VIEWER: number = 208
export const PERFORMER: number = 210
export const VISIBLE_ADMIN: number = 215
export const INVISIBLE_ADMIN: number = 220
export const VIEWER: Array<number> = [
  REGULAR_VIEWER,
  VIP_VIEWER,
  FREE_VIEWER,
  PROMO_VIEWER,
] // 205, 206, 207, 208
export const ADMIN: Array<number> = [VISIBLE_ADMIN, INVISIBLE_ADMIN] // 215, 220
export const VIP: Array<number> = [VIP_VIEWER, ...ADMIN] // 206, 215, 220

export const POINT_TYPE: any = {
  REAL_POINT: 2000,
  COUPON_POINT: 2010,
  GIFT_POINT: 2030,
}

export const CHARGE_TYPE: any = {
  EXCHANGE_MILEAGE: 440,
  SPENT_TIP: 441,
  WEB_PRESENT: 454,
  WEB_VOTE: 470,
  WEB_MATERIAL_PRESENT_VIEWER_TO_PERFORMER: 481,
  WEB_MATERIAL_PRESENT_VIEWER_TO_PERFORMER_EDUCATIONAL: 484,
}

export const LOCALES: Array<string> = [
  "en",
  "ja",
  "es",
  "ko",
  "zh-Hans",
  "zh-Hant",
]

export const FORCELOGIN: Array<string> = ["member"]

export const COUPONINTERNAL: Array<string> = ["rm7622", "mar2025thankyou"]
export const DEFAULTINTERNAL = COUPONINTERNAL[1]

export const NO_HEADER: Array<string> = [
  "/",
  "/member/timesale",
  "/suspension",
  "/trackRedirect",
  "/ja",
  "/ja/member/timesale",
  "/ja/suspension",
  "/ja/trackRedirect",
  "/es",
  "/es/member/timesale",
  "/es/suspension",
  "/es/trackRedirect",
  "/ko",
  "/ko/member/timesale",
  "/ko/suspension",
  "/ko/trackRedirect",
  "/zh-Hans",
  "/zh-Hans/member/timesale",
  "/zh-Hans/suspension",
  "/zh-Hans/trackRedirect",
  "/zh-Hant",
  "/zh-Hant/member/timesale",
  "/zh-Hant/suspension",
  "/zh-Hant/trackRedirect",
]
export const NO_FOOTER: Array<string> = NO_HEADER

export const DISPLAY_SETTING_ICON: Array<string> = ["/member/favorite"]

export const DAYS_IN_SUPER_NEWBIE: number = 20
export const DAYS_IN_NEWBIE: number = 60

export const SEARCH_PF_NAME_MIN_LENGTH: number = 2
export const SEARCH_FILTER_GUEST: Array<string> = [
  "newPerformer",
  /* "starPerformer", */
  "popular",
  "hasToy",
  "milf",
  "standby",
  "eighteen",
  "twentysix",
  "thirtysix",
  "cup1",
  "cup2",
  "cup3",
  "comeback",
  "voicechat",
]

export const SEARCH_FILTER_MEMBER: Array<string> = [
  "newPerformer",
  /* "starPerformer", */
  "popular",
  "couponOk",
  "hasToy",
  "milf",
  "standby",
  "eighteen",
  "twentysix",
  "thirtysix",
  "cup1",
  "cup2",
  "cup3",
  "comeback",
  "voicechat",
]

const STG_ORIGIN: Array<string> = [
  "https://local.dxlive.01.stg.vc:3000",
  "http://localhost:3000",
  "https://www.dxlive.01.stg.vc",
  "https://m.dxlive.01.stg.vc",
  "https://mbl.dxlive.01.stg.vc",
  "https://www.dxlive.05.stg.vc",
  "https://m.dxlive.05.stg.vc",
  "https://rtcstatic.dxlive.01.stg.vc",
  "https://mbrtcstatic.dxlive.01.stg.vc",
  "https://stg.whitelabel.dticash.com/",
]

const PROD_ORIGIN: Array<string> = [
  "https://www.dxlive.com",
  "https://m.dxlive.com",
  "https://mbl.dxlive.com",
  "https://rtcstatic.dxlive.com",
  "https://mbrtcstatic.dxlive.com",
]

export const ORIGIN =
  process.env.ENV === "production" || process.env.ENV === "prod"
    ? PROD_ORIGIN
    : STG_ORIGIN

export const CANCELLATION_GOODS_ID: number = 20045086

export const DISCOUNTLABEL_TEST_ONLY = 0

export const REGULAR_POINT_TYPE = 2000
export const COUPON_POINT_TYPE = 2010

export const MIN_SPENT_POINT_TO_WRITE_COMMENT = 6
export const MIN_SPENT_ANOTHER_POINT_FROM_LAST_COMMENT_DATE = 6

export const AUTH_TIMEOUT = 2000
export const PURCHASE_TIMEOUT = 90000
export const BANNER_TIMEOUT = 30000
export const FETCH_TIMEOUT = 10000

export const TIMESALE_PURCHASE_TIMEOUT: number = 90000

export const SESSION_HISTORY_LIMIT: number = 20
export const SESSION_HISTORY_PERIOD: number = 90

export const SECURE2_URL = process.env.NEXT_PUBLIC_D2P_URL
export const GTM = process.env.GATAG

export const DXPLUSLITEMONTHLY_PACKAGEID = 20047356
export const DXPLUSLITEANNUALLY_PACKAGEID = 20047366
export const DXPLUSPROMONTHLY_PACKAGEID = 20047086
export const DXPLUSPROANNUALLY_PACKAGEID = 20047096

export const SUBSCRIPTION_LITE_PLAN = 1
export const SUBSCRIPTION_PRO_PLAN = 2
export const MONTHLY_SUBSCRIPTION = 1
export const ANNUAL_SUBSCRIPTION = 2

export const SUBSCRIPTION_THANKYOU_GOODS_MOBILE = 20049726
export const SUBSCRIPTION_THANKYOU_GOODS_PC = 20049946

export const THANKYOU_GOODS_MOBILE = 20018047
export const THANKYOU_GOODS_PC = 1059907

export const WL_THANKYOU_GOODS = 40000011 // 3points
export const WL_SUBSCRIPTION_THANKYOU_GOODS = 40000012 // 5points

export const MILEAGE_RATE: any = {
  toPoint: 0.01,
  toPoint205: 0.01,
  toPoint210: 0.01,
  toPoint206: 0.01,
  toTip: 0.01,
} //RM2998

export const COOKIE_EXPIRED_DAYS: any = {
  NINETY: 7776000000, // netiA: 1000 * 3600 * 24 * 90
  THIRTY: 2592000000, // vauth: 1000 * 3600 * 24 * 30
  ONE:
    process.env.ENV === "production" || process.env.ENV === "prod"
      ? 86400000 // lastLogin: 1day 1000 * 3600 * 24 * 1
      : 3600000, // lastLogin: 60min 1000 * 60 * 60
}

export const FAVORITE_LIMIT: Record<number, number> = {
  [REGULAR_VIEWER]: 999, // 205
  [VIP_VIEWER]: 999, // 206
  [FREE_VIEWER]: 5, // 207
  [PROMO_VIEWER]: 10, // 208
  209: 0,
  [VISIBLE_ADMIN]: 50, // 215
}

export const PICKUP_PERFORMER_LIMIT: number = 10

export const CATEGORY_ID: any = {
  HIDE_PF_GUEST: 9929, // redirect to home page for guest if performer has this category
  NO_ADVERTISEMENT: 907, // no freechat video play if performer has this category
  FANBLEBEE_ACCOUNT: 9942, // fanblebee account if performer has this category
}

export const PREVIEW_TOTAL_SEC =
  process.env.ENV === "production" ||
  process.env.NEXT_PUBLIC_ENV === "production"
    ? 30
    : 60 // 30 sec total free preview per channel

export const PREVIEW_RESET_MS =
  process.env.ENV === "production" ||
  process.env.NEXT_PUBLIC_ENV === "production"
    ? 300000
    : 60000 // 300000ms = 5 minutes // clear used time after 5 min

export const ONLINE_NOTIFICATION_CLEAR_TIMEOUT_MILISEC = 10000 // 10 seconds
