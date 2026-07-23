import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import PurchaseModel from "@/app/model/purchaseModel"
import PromoCodeModel from "@/app/model/promoCodeModel"
import PurchaseContent from "./purchaseContent"
import { getUser } from "@/app/lib/auth"
import { PromoDataType, PurchaseParamType } from "@/types/purchase"
import UserModel from "@/app/model/userModel"
import UserHighRollerModel from "@/app/model/userHighRollerModel"
import { redisDel } from "@/app/lib/redis"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"
import {
  HIGH_ROLLER_PURCHASE,
  MEMBER_205_PURCHASE_JA,
  MEMBER_206_PURCHASE_JA,
  PROMO_MEMBER_PURCHASE_JA,
  SUPER_HIGH_ROLLER_MASTER_USER_ID,
  SUPER_HIGH_ROLLER_PURCHASE,
} from "@/app/conf/purchasePlan"
import { getSiteDetail } from "@/app/lib/whitelabel"
import {
  WL_PROMO_PURCHASE_JA,
  WL_REGULAR_PURCHASE_JA,
} from "@/app/conf/wlPurchasePlan"
import { PROMO_VIEWER, REGULAR_VIEWER } from "@/app/conf/config"
import { SITE_ID } from "@/app/conf/siteId"
import { SubScriptionType } from "@/types/user"
import { redirect } from "@/app/lib/navigation"

const PREFIX = "User_M"

export default async function PurchasePoints(props: {
  params: Promise<{ locale: string }>
}) {
  const params = await props.params

  const { locale } = params

  const loginUser = (await getUser(true)) as UserType

  const user = await new UserModel().getUser30SecCache(
    loginUser.user_id as number,
  )
  if (!user?.master_user_id || !user?.user_type) {
    redirect({ href: `/login?redirect=/${locale}/home`, locale })
  }

  const userPoints = await new UserModel().getUserPoints(
    loginUser.master_user_id as number,
  )
  logger.info(`userPointsHandle userPoints: ${userPoints.points}`)

  // Get subscription to check if user owns dxplus plan
  const subscription = await new UserModel().getSubscription(
    loginUser.master_user_id as number,
  )

  // get whitelabel config via api
  const whitelabel = await getSiteDetail()
  const site_id = whitelabel?.site?.whitelabel
    ? SITE_ID["whitelabel"]
    : SITE_ID["d2"]

  const _promoData = await new PromoCodeModel().getPromoCodeList(user, site_id)
  const isSuperHighRoller = SUPER_HIGH_ROLLER_MASTER_USER_ID.includes(
    loginUser.master_user_id as number,
  )

  const affPromoCookie = (await cookies()).get("affPromoCode")
  const affPromoCode = affPromoCookie?.value ?? ""

  const convertToArray = (obj: any) => {
    if (obj instanceof Array) {
      return obj
    } else {
      return [obj]
    }
  }
  if (!String(_promoData).includes("error")) {
    const newArray = convertToArray(_promoData.available_promo)
    _promoData.available_promo = newArray
  }

  const getDataFromPromoCode = async (promoCode: string) => {
    "use server"

    const promoCodeModel = new PromoCodeModel()
    let promo_detail = await promoCodeModel.getPromoCodeDetail(promoCode)
    promo_detail = await promoCodeModel.validatePromoCode(promo_detail, site_id)

    return promo_detail
  }

  const purchasePointHandle = async (purchaseParam: PurchaseParamType) => {
    "use server"

    redisDel(`${PREFIX}_points_${loginUser.master_user_id}`)
    logger.info("purchasePointHandle purchaseParam")
    logger.info(purchaseParam)

    // there is no ip_address in vc_user.ip_address
    // pass ip_address from vauth
    const res = await new PurchaseModel().purchasePoint(
      purchaseParam,
      user as UserType,
    )
    //https://nextjs.org/docs/app/api-reference/functions/revalidatePath#revalidating-a-layout-path
    revalidatePath("/", "layout") // update current points in menu
    logger.info("purchasePointHandle res")
    logger.info(res)

    // https://centralwiki.hypermediasystems.com/A/DTI_FlashPurchase
    return res
  }

  const userPointsHandle = async () => {
    "use server"
    const res = await new UserModel().getUserPoints(
      loginUser.master_user_id as number,
    )
    logger.info(`userPointsHandle res: ${res}`)
    return res.points
  }

  const getPurchaseList = async () => {
    "use server"

    const user = await new UserModel().getUser30SecCache(
      loginUser.user_id as number,
      true,
    )

    const highRollerStatus = await new UserHighRollerModel().getUserHighRoller(
      loginUser.master_user_id as number,
    )
    const isHighRoller = Number(highRollerStatus) === 1

    const member205PurchaseListForUser = (): Array<
      (typeof MEMBER_205_PURCHASE_JA)[number]
    > =>
      isHighRoller
        ? [...MEMBER_205_PURCHASE_JA, ...HIGH_ROLLER_PURCHASE]
        : MEMBER_205_PURCHASE_JA

    const member206PurchaseListForUser = (): Array<
      (typeof MEMBER_206_PURCHASE_JA)[number]
    > =>
      isHighRoller
        ? [...MEMBER_206_PURCHASE_JA, ...HIGH_ROLLER_PURCHASE]
        : MEMBER_206_PURCHASE_JA

    // purchase list
    let PURCHASE_LIST =
      user.user_type === PROMO_VIEWER
        ? PROMO_MEMBER_PURCHASE_JA
        : user.user_type === REGULAR_VIEWER
          ? member205PurchaseListForUser()
          : member206PurchaseListForUser()

    PURCHASE_LIST = isSuperHighRoller
      ? [...PURCHASE_LIST, ...SUPER_HIGH_ROLLER_PURCHASE]
      : PURCHASE_LIST

    // whitelabel purchase list
    if (whitelabel?.site?.whitelabel) {
      PURCHASE_LIST =
        user.user_type === PROMO_VIEWER
          ? WL_PROMO_PURCHASE_JA
          : WL_REGULAR_PURCHASE_JA
    }

    return PURCHASE_LIST
  }

  const getPromoData = async () => {
    "use server"

    const promoData = await new PromoCodeModel().getPromoCodeList(
      user,
      site_id,
      true,
    )
    return promoData
  }

  // purchase list
  const PURCHASE_LIST = await getPurchaseList()

  return (
    <PurchaseContent
      locale={locale}
      loginUser={user}
      _promoData={_promoData as PromoDataType}
      userPoints={userPoints}
      PURCHASE_LIST={PURCHASE_LIST}
      whitelabel={whitelabel}
      getDataFromPromoCode={getDataFromPromoCode}
      purchasePointHandle={purchasePointHandle}
      userPointsHandle={userPointsHandle}
      getPurchaseList={getPurchaseList}
      getPromoData={getPromoData}
      affPromoCode={affPromoCode}
      subscription={subscription}
    />
  )
}
