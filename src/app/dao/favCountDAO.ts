import DAO from "./dao"
import {
  PERFORMER_VOICECHAT_PC_RATE_ID,
  PERFORMER_VOICECHAT_MOBILE_RATE_ID,
} from "@/app/conf/rateId"
import { SITE_ID } from "@/app/conf/siteId"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_fav_count"
export default class FavCountDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getActiveSessionFavList3Days() {
    logger.info("ReferralCodeDAO->getReferralCode")

    try {
      const sql = `SELECT p.user_id, p.user_name, fc.fav_count_3day,
                    CEILING(TIMESTAMPDIFF(HOUR, u.date_first_login, NOW())/24 ) active_days,
                    p.days_logged_in,
                    s.component_bit,
                    IF (s.server_id > 400, 1, 0) AS rtc_pf_session,
                    s.session_type,
                    s.num_viewers,
                    s.freechat_mode, 
                    u.site_id,
                    s.lovense_status,
                    p.categories
                FROM ${TABLE} fc
                JOIN vc_user u ON fc.contact_id = u.user_id
                JOIN vc_performer p ON fc.contact_id = p.user_id
                JOIN vc_active_session s ON fc.contact_id = s.user_id AND s.break_mode = 0 
                    AND (s.hidden_key IS NULL OR s.hidden_key = '') 
                    AND s.rate_id <> ${PERFORMER_VOICECHAT_PC_RATE_ID}
                    AND s.rate_id <> ${PERFORMER_VOICECHAT_MOBILE_RATE_ID}
                WHERE u.user_type in (210) 
                    AND u.user_status = 1
                    AND u.date_first_login <> '0000-00-00 00:00:00'
                    AND s.break_mode <> 1
                    AND s.hidden_key = ''
                    AND u.test_flag = 0  
                    AND p.categories NOT LIKE '%9915%' 
                    ORDER BY CASE WHEN s.session_type = 110 THEN 1 ELSE 2 END ASC,  
                CASE WHEN s.session_type = 110 THEN CASE WHEN s.site_id = ${SITE_ID.jp} THEN 1 ELSE 2 END ELSE 0 END ASC,  
                s.freechat_mode DESC`

      const results = await this.query({
        sql: sql,
        values: [],
      })
      const activeSessionFavList3Days = results as any[]
      if (activeSessionFavList3Days.length > 0) return activeSessionFavList3Days
      return []
    } catch (error) {
      logger.info("FavCountDAO->getActiveSessionFavList3Days->error")
      logger.error(error)
    }
  }
}
