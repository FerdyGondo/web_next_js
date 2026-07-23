import { redisSet, redisGet, redisSetNx } from "@/app/lib/redis"
import MileagePromoDAO from "../dao/mileagePromoDAO"
import UserDAO from "../dao/userDAO"
import TrackingDAO from "../dao/trackingDAO"
import UserMileageDAO from "../dao/userMileageDAO"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

const PREFIX = "Category_M"
const CACHE_EXPIRED_5_MIN = 18000 //5 * 60 * 60
const RATE = {
  post_pf_review: 20,
  send_first_mail: 100,
  add_favorite: 20,
  upload_avatar: 200,
  edit_profile: 100,
  complete_profile: 500,
} as any

export default class MileagePromoModel {
  //giveMileage
  public async giveMileage(user_id: number, from_page: string) {
    logger.info("MileagePromoModel->giveMileage")
    const mileage = RATE[from_page]
    if (!mileage) {
      return "wrong promo"
    }
    // Distributed lock only for complete_profile to prevent race condition / double-give
    if (from_page === "complete_profile") {
      const lockKey = `mileage_promo_lock:${user_id}:${from_page}`
      const lockAcquired = await redisSetNx(lockKey, 1, 30)
      if (!lockAcquired) {
        const existing = await this.get(user_id, false)
        if (existing?.[from_page]) {
          return existing[from_page]
        }
        return "please retry"
      }
    }

    const user = (await new UserDAO("SLAVE").select({ user_id })) as UserType
    if (
      from_page &&
      (user["site_id"] == 1000050 ||
        user["site_id"] == 20003236 ||
        user["site_id"] == 1015561 ||
        user["site_id"] == 1019151 ||
        user["site_id"] == 1021575 ||
        user["site_id"] == 1021576)
    ) {
      return "En disabled"
    }

    //const result = await categoryDAO.search(category_domain, category_id)
    const trackingDAO = new TrackingDAO("MASTER")
    await trackingDAO.beginTransaction()
    let mileagePromoResult = await this.get(user_id, false)
    logger.info(">>>>MileagePromoModel->giveMileage>mileagePromoResult")
    logger.info(mileagePromoResult)
    mileagePromoResult =
      mileagePromoResult && Object.keys(mileagePromoResult).length > 0
        ? mileagePromoResult
        : null
    if (mileagePromoResult && mileagePromoResult[from_page]) {
      await trackingDAO.rollBack()
      return mileagePromoResult[from_page]
    }
    //insert tracking
    const args = {
      user_id: user.user_id,
      user_name: user.user_name,
      to_user_id: user.user_id,
      to_user_name: user.user_name,
      points: mileage,
      admin_name: from_page,
      commission_rate: 0,
      charge_type: 445,
      admin_memo: "Mileage Promotions",
      date_applied: "now()",
      date_created: "now()",
      date_modified: "now()",
    }

    const trackingData = await trackingDAO.insert(args)
    logger.info("MileagePromoModel->giveMileage>trackingData")
    logger.info(args)
    logger.info(trackingData)
    if (!trackingData) {
      logger.error("[BonusTracking::Fail] failed to insert vc_tracking")
      logger.error("error", args)
      await trackingDAO.rollBack()
      return false
    }
    const tracking_id = trackingData.insertId
    //insert user mileage
    const MileArgs = {
      master_user_id: user.master_user_id,
      user_id: user.user_id,
      points: mileage,
      balance: mileage,
      charge_type: 455,
      admin_name: from_page,
      admin_memo: "Mileage Promotions",
      expire_date: "2038-01-01",
      date_created: "now()",
      date_modified: "now()",
    }
    const userMileageData = await new UserMileageDAO("POINT_MASTER").insert(
      MileArgs,
    )
    logger.info("MileagePromoModel->giveMileage>userMileageData")
    logger.info(MileArgs)
    logger.info(userMileageData)
    if (!userMileageData) {
      logger.error("error", "[BonusMileage::Fail] failed to insert vc_mileage")
      logger.error("error", MileArgs)
      await trackingDAO.rollBack()
      return false
    }

    let result = null
    if (mileagePromoResult) {
      const primary_key = { user_id: user.user_id }
      const params = { date_modified: "now()" } as any
      params[from_page] = tracking_id
      result = await new MileagePromoDAO("MASTER").update(primary_key, params)
      logger.info("MileagePromoModel->giveMileage>userMileageData>update")
      logger.info(result)
    } else {
      const params = {
        user_id: user.user_id,
        date_created: "now()",
        date_modified: "now()",
      } as any
      params[from_page] = tracking_id
      result = await new MileagePromoDAO("MASTER").insert(params)
      logger.info("MileagePromoModel->giveMileage>userMileageData>insert")
      logger.info(result)
    }
    await trackingDAO.commit()
    return result
  }

  public async get(user_id: number, cache: boolean) {
    const cacheName = `MileagePromo_${user_id}_0622`
    if (cache) {
      const cacheData = await redisGet(cacheName)
      if (cacheData) {
        return cacheData
      }
    }
    const mileagePromoDAO = new MileagePromoDAO("SLAVE")
    const result = await mileagePromoDAO.get(user_id as number)
    logger.info("MileagePromoModel->get")
    logger.info(result)
    if (result) return result
    return null
    return result
  }
}
