import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_gift_wish_list"
const TABLE_PRESENT_ITEM = "vc_present_item"
const TABLE_PRESENT_LOCATION = "vc_present_location"

export default class GiftWishListDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getGiftWish(performer_id: number) {
    if (!performer_id) return []

    try {
      let sql = `SELECT pi.present_id,
                       pi.count,
                       pi.category_id,
                       pi.points,
                       TRUNCATE(pi.mileage, 0) mileage,
                       pi.status,
                       pi.name_en,
                       pi.name,
                       pi.description,
                       IF(date_sub(NOW(), INTERVAL 60 DAY ) < pi.date_created , 1, 0) isnewgift
                  FROM ${TABLE} gwl
                       LEFT JOIN ${TABLE_PRESENT_ITEM} pi ON (gwl.present_id = pi.present_id)
                 WHERE gwl.performer_id = ?
                   AND pi.status = 1
                   AND (pi.points > 0 OR pi.mileage > 0)
                ORDER BY gwl.date_created DESC`

      let values = [performer_id]

      const results = await this.query({
        sql: sql,
        values: values,
      })

      const giftWishList = results as any[]
      logger.info(giftWishList)
      if (giftWishList.length > 0) return giftWishList
      return []
    } catch (error) {
      logger.error("GiftWishListDAO->getGiftWish->error")
      logger.error(error)
      return []
    }
  }
}
