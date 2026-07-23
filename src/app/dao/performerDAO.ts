import DAO from "./dao"
import { PerformerType } from "@/types/performer"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_performer"

export default class PerformerDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getPerformer(performer_name: string) {
    try {
      const results = await this.query({
        sql: `SELECT 
                  p.user_id, 
                  p.user_name, 
                  p.categories, 
                  p.age, 
                  p.dob_month,
                  p.dob_day,
                  p.weight, 
                  p.breast_size, 
                  p.waist_size, 
                  p.hip_size, 
                  p.breast_cup, 
                  p.introduction,
                  p.ideal_sex,
                  p.days_logged_in,
                  IF(NOW() < p.date_next_online, date_format(p.date_next_online,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online,
                  IF(NOW() < p.date_next_online2, date_format(p.date_next_online2,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online2,
                  IF(NOW() < p.date_next_online3, date_format(p.date_next_online3,'%Y-%m-%d %H:%i:%s'), NULL) AS date_next_online3,
                  p.x_url,
                  p.place_of_origin,
                  p.what_do_you_do,
                  ceiling(TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days,
                  u.site_id,
                  u.chat_lang
                FROM vc_performer p, vc_user u
                WHERE p.user_id = u.user_id 
                  AND u.user_status = 1
                  AND u.user_name = ?`,

        values: [performer_name],
      })
      const performer = results as PerformerType[]
      if (performer.length > 0) return performer[0]
      else return {}
    } catch (error) {
      logger.error("PerformerDAO->getPerformer->error")
      logger.error(error)
    }
  }
}
