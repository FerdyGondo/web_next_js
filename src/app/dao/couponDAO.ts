import DAO from "./dao"
import { CANCELLATION_GOODS_ID } from "@/app/conf/config"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_coupon"
export default class CouponDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getBalance(master_user_id: number) {
    try {
      const results = await this.query({
        sql: `
          SELECT IF (sum(balance) > 0, sum(balance), 0) AS coupon
          FROM ${TABLE}
          WHERE user_id = ?
          AND balance > 0
          AND date_start <= now()
          AND date_end >= now()`,
        values: [master_user_id],
      })

      const coupon = results as any
      logger.info("CouponDAO->getBalance")
      logger.info(coupon)
      if (coupon.length > 0) return coupon[0]
      else return {}
    } catch (error) {
      logger.error("CouponDAO->getBalance->error")
      logger.error(error)
    }
  }

  public async checkValidCoupon(master_user_id: number, goods_id?: number) {
    try {
      let sql = `
        SELECT
          coupon_id,
          balance,
          DATE_FORMAT(date_end, '%Y-%m-%dT%H:%i:%s') AS formatted_date_end,
          DATE_FORMAT(date_end, '%m/%d %H:%i:%s') AS date_end
        FROM ${TABLE}
        WHERE user_id = ?
        AND date_start <= now()
        AND date_end >= now()
        LIMIT 1`
      let values = [master_user_id]

      if (goods_id === CANCELLATION_GOODS_ID) {
        // CANCELLATION_GOODS_ID = 20045086
        // cancellation_goods_id
        sql = `
          SELECT coupon_id, balance
          FROM ${TABLE}
          WHERE user_id = ?
          AND date_start <= now()
          AND date_add(date_created, INTERVAL 30 day) >= now()
          AND goods_id = ? 
          LIMIT 1`
        values = [master_user_id, goods_id]
      }

      const results = await this.query({
        sql: sql,
        values: values,
      })

      const coupon = results as any
      logger.info("CouponDAO->checkValidCoupon")
      logger.info(coupon)
      if (coupon.length > 0) return coupon[0]
      else return {}
    } catch (error) {
      logger.error("CouponDAO->checkValidCoupon->error")
      logger.error(error)
    }
  }

  public async getNewCoupons(master_user_id: number) {
    if (!master_user_id) {
      return false
    }

    try {
      const results = await this.query({
        sql: `
          SELECT a.coupon_id, a.balance, a.date_created
          FROM ${TABLE} a, ${TABLE} b
          WHERE a.coupon_id <> b.coupon_id
          AND a.date_created = b.date_created
          AND a.goods_id = b.goods_id
          AND a.user_id = b.user_id
          AND a.user_id = ?
          AND a.date_created > date_sub(now(), INTERVAL 1 minute)
          AND a.date_end > date_sub(now(), INTERVAL 1 minute)`,
        values: [master_user_id],
      })

      const coupon = results as any
      logger.info("CouponDAO->getNewCoupons")
      logger.info(coupon)
      if (coupon.length > 0) return coupon
      else return []
    } catch (error) {
      logger.error("CouponDAO->getNewCoupons->error")
      logger.error(error)
    }
  }
}
