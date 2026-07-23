import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_mileage_promo"
export default class MileagePromoDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async get(user_id: number) {
    logger.info("MileagePromoDAO->get")

    try {
      const results = await this.query({
        sql: `SELECT
                user_id,
                edit_profile,
                complete_profile,
                upload_avatar,
                send_first_mail,
                verify_notificaiton_mail,
                add_favorite,
                post_pf_review,
                DATE_FORMAT(date_claimed, '%Y-%m-%d %H:%i:%s') as date_claimed,
                DATE_FORMAT(Date_SUB(NOW(), INTERVAL 1 DAY), '%Y-%m-%d 00:00:00') as yesterday,
                consecutive_count,
                date_created,
                date_modified
              FROM ${TABLE}
              WHERE user_id = ?`,

        values: [user_id],
      })

      const mileagePromo = results as any
      logger.info(mileagePromo)
      if (mileagePromo.length > 0) return mileagePromo[0]
      return {}
    } catch (error) {
      logger.info("MileagePromoDAO->get->error")
      logger.error(error)
    }
  }
}
