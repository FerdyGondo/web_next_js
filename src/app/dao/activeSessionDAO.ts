import DAO from "./dao"
import { OnlinePerformerType } from "@/types/onlinePerformer"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_active_session"
export default class ActiveSessionDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getAllPerformers() {
    logger.info("ActiveSessionDAO->getAllPerformers")

    try {
      const results = await this.query({
        sql: `SELECT u.user_id, u.user_name, p.categories, p.days_logged_in, u.test_flag,
                ceiling(TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days,
                IF(s.hidden_key != "", NULL, s.session_type) AS session_type_sort,
                s.channel_id,
                s.hidden_key,
                s.session_type, s.component_bit,
                s.lovense_status,
                IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use,
                s.freechat_mode,
                s.num_viewers, s.free_viewer_count,
                p.thumbnail_message, p.age, p.height, s.rate_id, s.free_session_time, u.site_id,
                floor(time_to_sec(timediff(now(), if(s.time_2shot_started > 0 ,s.time_2shot_started, null)))/60) two_shot_minutes
              FROM vc_performer p
                INNER JOIN vc_user u  ON ( u.user_id = p.user_id)
                LEFT JOIN vc_active_session s ON  (p.user_id = s.user_id)
              WHERE  u.user_status = 1
                AND u.user_type = 210
                AND u.date_first_login <> '0000-00-00 00:00:00' 
                AND u.test_flag = 0 
                AND p.user_id not in (SELECT user_id from vc_user_category uc WHERE uc.category_id in (9925,9906)) 
              ORDER BY u.site_id ASC
              ,CASE s.session_type
                WHEN 115 THEN 1
                WHEN 120 THEN 1
                WHEN 110 THEN 3
                WHEN 125 THEN 4
                WHEN 130 THEN 4
                ELSE 9
              END
              , IF ((s.session_type IN (115,120)) AND (p.categories like "%9936%" OR p.categories like "%9938%"),1,0) DESC
              , IF ((s.session_type = 110) AND (p.categories like "%9937%" OR p.categories like "%9938%"),1,0) DESC
              , s.num_viewers DESC
              , two_shot_minutes DESC
              , p.display_date_last_login desc LIMIT 0, 50`,
        values: [],
      })

      logger.info("ActiveSessionDAO->getAllPerformers->result")
      logger.info(results)
      const allPerformers = results as OnlinePerformerType[]
      if (allPerformers.length > 0) return allPerformers
      else return []
    } catch (error) {
      logger.error("ActiveSessionDAO->getAllPerformers->error")
      logger.error(error)
    }
  }

  /**
   * Online performers (single query). Includes fav_count_3day for popular filter.
   * Popular list is derived in model by filtering fav_count_3day >= 25 and sorting by fav_count_3day DESC.
   */
  public async getOnlinePerformers() {
    logger.info("ActiveSessionDAO->getOnlinePerformers")

    try {
      const results = await this.query({
        sql: `SELECT u.user_id, u.user_name, p.categories, p.days_logged_in, u.test_flag,
                ceiling(TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days,
                IF(s.hidden_key != '', NULL, s.session_type) AS session_type_sort,
                s.channel_id,
                s.hidden_key,
                s.session_type, s.component_bit,
                s.lovense_status,
                IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use,
                s.freechat_mode,
                s.num_viewers, s.free_viewer_count,
                p.thumbnail_message, p.age, p.height, p.display_date_last_login, s.rate_id, s.free_session_time, u.site_id,
                floor(time_to_sec(timediff(now(), if(s.time_2shot_started > 0 ,s.time_2shot_started, null)))/60) two_shot_minutes,
                fc.fav_count_3day
              FROM vc_active_session s
                INNER JOIN vc_user u ON s.user_id = u.user_id
                INNER JOIN vc_performer p ON s.user_id = p.user_id
                LEFT JOIN (SELECT contact_id, fav_count_3day FROM vc_fav_count WHERE fav_count_3day >= 15) fc ON p.user_id = fc.contact_id
              WHERE u.user_status = 1
                AND u.user_type = 210
                AND s.break_mode = 0
                AND s.hidden_key = ''
              ORDER BY u.site_id ASC
              ,CASE s.session_type
                WHEN 115 THEN 1
                WHEN 120 THEN 1
                WHEN 110 THEN 3
                WHEN 125 THEN 4
                WHEN 130 THEN 4
                ELSE 9
              END
              , IF ((s.session_type IN (115,120)) AND (p.categories like '%9936%' OR p.categories like '%9938%'),1,0) DESC
              , IF ((s.session_type = 110) AND (p.categories like '%9937%' OR p.categories like '%9938%'),1,0) DESC
              , s.num_viewers DESC
              , two_shot_minutes DESC`,
        values: [],
      })

      logger.info("ActiveSessionDAO->getOnlinePerformers->result")
      logger.info(results)
      const onlinePerformers = results as OnlinePerformerType[]
      if (onlinePerformers.length > 0) return onlinePerformers
      else return []
    } catch (error) {
      logger.error("ActiveSessionDAO->getOnlinePerformers->error")
      logger.error(error)
    }
  }

  public async searchByName(user_name: string) {
    logger.info("ActiveSessionDAO->searchByName")
    if (!user_name) return []

    try {
      const results = await this.query({
        sql: `SELECT u.user_id, u.user_name, p.categories,
                p.days_logged_in, ceiling(TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days,
                IF(s.hidden_key != '', NULL, s.session_type) AS session_type_sort,
                s.channel_id,
                s.hidden_key,
                p.thumbnail_message, p.age, p.height,
                s.session_type, s.component_bit,
                s.lovense_status,
                IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use,
                s.freechat_mode,
                s.num_viewers, s.free_viewer_count,
                p.thumbnail_message, p.age, p.height, s.rate_id, s.free_session_time, u.site_id,
                floor(time_to_sec(timediff(now(), if(s.time_2shot_started > 0 ,s.time_2shot_started, null)))/60) two_shot_minutes
              FROM vc_performer p
                INNER JOIN vc_user u ON p.user_id = u.user_id
                LEFT JOIN vc_active_session s ON (p.user_id = s.user_id AND s.break_mode = 0 AND s.hidden_key = '')
              WHERE u.user_status = 1
                AND u.user_type = 210
                AND p.user_name like ?
                AND (s.session_type IS NOT NULL || p.categories NOT LIKE '%9925%')
              ORDER BY s.num_viewers DESC`,
        values: [`%${user_name}%`],
      })
      const onlinePerformers = results as OnlinePerformerType[]
      if (onlinePerformers.length > 0) return onlinePerformers
      else return []
    } catch (error) {
      logger.error("ActiveSessionDAO->searchByName->error")
      logger.error(error)
    }
  }

  public async getPerformerOnlineStatushByName(user_name: string) {
    logger.info("ActiveSessionDAO->getPerformerOnlineStatushByName")
    if (!user_name) return []

    try {
      const results = await this.query({
        sql: `SELECT u.user_id, u.user_name, p.categories,
                p.days_logged_in, ceiling(TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days,
                IF(s.hidden_key != '', NULL, s.session_type) AS session_type_sort,
                s.channel_id,
                s.hidden_key,
                p.thumbnail_message, p.age, p.height,
                s.session_type, s.component_bit,
                s.lovense_status,
                IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use,
                s.freechat_mode,
                s.num_viewers, 
                s.free_viewer_count,
                s.toy_app,
                p.thumbnail_message, p.age, p.height, s.rate_id, s.free_session_time, u.site_id,
                floor(time_to_sec(timediff(now(), if(s.time_2shot_started > 0 ,s.time_2shot_started, null)))/60) two_shot_minutes
              FROM vc_performer p
                INNER JOIN vc_user u ON p.user_id = u.user_id
                LEFT JOIN vc_active_session s ON (p.user_id = s.user_id AND s.break_mode = 0 AND s.hidden_key = '')
              WHERE u.user_status = 1
                AND u.user_type = 210
                AND p.user_name = ?
              ORDER BY s.num_viewers DESC`,
        values: [user_name],
      })
      const onlinePerformers = results as OnlinePerformerType[]
      if (onlinePerformers.length > 0) return onlinePerformers
      else return []
    } catch (error) {
      logger.error("ActiveSessionDAO->searchByName->error")
      logger.error(error)
    }
  }
}
