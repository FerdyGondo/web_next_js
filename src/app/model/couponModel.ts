import { redisSet, redisGet } from "@/app/lib/redis"
import CouponDAO from "../dao/couponDAO"
import GoodsDAO from "../dao/goodsDAO"
import { UserType } from "@/types/user"
import { CANCELLATION_GOODS_ID } from "@/app/conf/config"
import { logger } from "@/app/lib/logger"

const PREFIX = "COUPON"
const CACHE_EXPIRED_30_SEC = 30

export default class CouponModel {
  public async getBalance(loginUser: UserType) {
    if (!loginUser?.master_user_id) return 0

    const cacheName = `${PREFIX}_${loginUser.master_user_id}`
    const data = await redisGet(cacheName)
    if (data) {
      return data.coupon
    } else {
      const couponDAO = new CouponDAO("SLAVE")
      const coupon = await couponDAO.getBalance(loginUser.master_user_id)
      if (coupon) redisSet(cacheName, coupon, CACHE_EXPIRED_30_SEC)
      return coupon?.coupon || 0
    }
  }

  public async checkValidCoupon(
    loginUser: UserType,
    goods_id?: number,
    noCache?: boolean,
  ) {
    if (!loginUser?.master_user_id) return {}

    const cacheName = `${PREFIX}_VALID_${loginUser.master_user_id}`
    if (!noCache) {
      const data = await redisGet(cacheName)
      if (data) {
        return data
      }
    }

    const couponDAO = new CouponDAO("SLAVE")
    const coupon = await couponDAO.checkValidCoupon(
      loginUser.master_user_id,
      goods_id,
    )
    if (coupon) redisSet(cacheName, coupon, CACHE_EXPIRED_30_SEC)
    return coupon
  }

  public async issueCoupon(loginUser: UserType) {
    if (!loginUser.goods_id || !loginUser.user_id) {
      return false
    }

    const goods = await new GoodsDAO("SLAVE").select({
      goods_id: loginUser.goods_id,
    })
    logger.info("couponModel->issueCoupon->goods")
    logger.info(goods)

    //
    /*goods: {
      "goods_id": 20018047,
      "package_id": 20018307,
      "goods_name": "DXLIVE Coupon 3pt [Mobile]",
      "point_type": 2010,
      "site_id": 20000607,
      "price": "0.00",
      "points": "3.00",
      "expire_days": 1,
      "user_type": 0,
      "night_work_flag": 0,
      "test_flag": 0,
      "goods_status": 1,
      "goods_type": 9,
      "date_created": "2010-10-27T11:36:54.000Z",
      "date_modified": "2023-03-15T09:25:20.000Z"
    }*/
    //

    if (goods.length === 0) {
      logger.error("error", "[issueCoupon] goods_id cannot be found")
      return false
    }

    if (goods.goods_id === 0 || goods.point_type === 2000) {
      logger.info("info", "[issueCoupon] $goods_id cannot be found")
      return false
    } else {
      let validCoupon = {}
      if (loginUser.goods_id === CANCELLATION_GOODS_ID) {
        validCoupon = await this.checkValidCoupon(
          loginUser,
          loginUser.goods_id,
          true,
        )
      } else {
        validCoupon = await this.checkValidCoupon(loginUser, 0, true)
      }
      logger.info("couponModel->issueCoupon->checkValidCoupon")
      logger.info(validCoupon)

      if (Object.keys(validCoupon).length > 0) {
        return "exists"
      }
    }

    //RM8031 change user_id to master_user_id for coupon issue.
    logger.info(
      `[issueCoupon] goods_id=${loginUser.goods_id}, point_type=${goods.point_type}, price=${goods.price}, master_user_id=${loginUser.master_user_id}`,
    )

    const current_time = "now()"
    let expire_date =
      goods.expire_days > 0
        ? `now() + interval 5 minute`
        : "4000-01-01 00:00:00"
    if (process.env.ENV === "prod" || process.env.ENV === "production") {
      expire_date =
        goods.expire_days > 0
          ? `now() + interval ${goods.expire_days} day`
          : "4000-01-01 00:00:00"
    }

    //Will be inserting master_user_id in user_id column.
    const insertParams = {
      site_id: loginUser.site_id,
      goods_id: loginUser.goods_id,
      user_id: loginUser.master_user_id,
      points: goods.points,
      balance: goods.points,
      date_start: current_time,
      date_end: expire_date,
      date_created: current_time,
      date_modified: current_time,
    }

    const couponDAO = new CouponDAO("MASTER")
    const result = await couponDAO.insert(insertParams)

    logger.info("couponModel->issueCoupon->result")
    logger.info(result)
    logger.info(goods.points)

    //Sleep 1 second then check for new rows.
    //sleep(1);
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const new_rows = await couponDAO.getNewCoupons(
      loginUser.master_user_id as number,
    )
    logger.info(new_rows)
    if (new_rows === false) {
      logger.error("[issueCoupon] missing master_user_id")
      logger.error(insertParams)
    }

    if (new_rows.length > 1) {
      const key = { coupon_id: new_rows[0]["coupon_id"] }
      const values = { balance: 0.0 }
      const fix_result = await couponDAO.update(key, values)
    }

    if (
      (result && result?.affectedRows && result?.affectedRows === 0) ||
      !result
    ) {
      logger.error("[issueCoupon] insert-FAIL")
      logger.error(insertParams)

      return false
    }

    // cache new data in Redis
    redisSet(
      `${PREFIX}_${loginUser.master_user_id}`,
      { coupon: goods.points },
      CACHE_EXPIRED_30_SEC,
    )

    // cache new data in Redis
    if (loginUser.goods_id === CANCELLATION_GOODS_ID) {
      await this.checkValidCoupon(loginUser, loginUser.goods_id, true)
    } else {
      await this.checkValidCoupon(loginUser, 0, true)
    }

    return true
  }
}
