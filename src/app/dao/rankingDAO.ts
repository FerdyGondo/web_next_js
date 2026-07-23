import DAO from "./dao"
import { PerformerRankingType } from "@/types/performer"
import { RANKING_LIMIT } from "@/app/conf/ranking"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_ranking"
export default class RankingDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getOnlineRanking(
    week: string,
    limit: number = RANKING_LIMIT,
    ranking_type: number = 0,
    ccg_show: boolean = false,
  ) {
    //ranking type
    ranking_type = ranking_type >= 0 && ranking_type <= 22 ? ranking_type : -1
    if (ranking_type == -1) {
      return []
    }

    //limit
    limit = limit > 0 && limit < 1000 ? limit : RANKING_LIMIT

    //week
    week = week === "last_week" ? week : "this_week"

    try {
      const results = await this.query({
        sql: `SELECT s.user_id
                , s.user_name
                , s.session_type
                , s.component_bit
                , s.num_viewers
                , s.free_viewer_count
                , s.freechat_mode
                , s.hidden_key
                , s.lovense_status
                , IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use
                , ifnull(r.this_week, 1000000) this_week
                , r.this_week, r.ranking_type
                , p.categories, p.thumbnail_message
                , IF(NOW() < p.date_next_online, date_format(p.date_next_online,'%Y/%m/%d %H:%i'), NULL) AS date_next_online
                , IF(NOW() < p.date_next_online2, date_format(p.date_next_online2,'%Y/%m/%d %H:%i'), NULL) AS date_next_online2
                , IF(NOW() < p.date_next_online3, date_format(p.date_next_online3,'%Y/%m/%d %H:%i'), NULL) AS date_next_online3
                FROM vc_active_session s
                INNER JOIN vc_user u ON s.performer_id = u.user_id AND u.test_flag = 0
                LEFT JOIN vc_ranking r ON s.performer_id = r.user_id AND r.ranking_type = ? AND r.${week} > 0
                JOIN vc_performer p ON s.performer_id = p.user_id
                WHERE s.user_type = 210 AND ${week} > 0 AND s.hidden_key = '' AND break_mode <> 1
                ORDER BY ${week} ASC
                LIMIT ${limit}`,
        values: [ranking_type],
      })
      const performerRanking = results as PerformerRankingType[]
      logger.info("RankingDAO->getOnlineRanking->result")
      //logger.info(performerRanking)
      if (performerRanking.length > 0) return performerRanking
      else return []
    } catch (error) {
      logger.error("RankingDAO->getOnlineRanking->error")
      logger.error(error)
    }
  }

  public async getRankingOnly(
    week: string,
    limit: number = RANKING_LIMIT,
    ranking_type: number = 0,
    ccg_show: boolean = false,
    kl_show: boolean = false,
  ) {
    let dy_offline = 0

    //ranking type
    ranking_type = ranking_type >= 0 && ranking_type <= 22 ? ranking_type : -1
    if (ranking_type == -1) {
      return []
    }

    //limit
    limit = limit > 0 && limit < 1000 ? limit : RANKING_LIMIT

    //week
    if (week === "this_week_offdy") {
      dy_offline = 1
    }
    week = week === "last_week" ? week : "this_week"

    //prepare query
    let sql = `SELECT a.user_id
                  , a.this_week
                  , a.last_week
                  , u.site_id
                  , CEILING( TIMESTAMPDIFF(hour, u.date_first_login, now())/24 ) active_days
                  , a.date_modified AS date_updated
                  , u.user_name, p.categories, p.thumbnail_message
                  , IF(NOW() < p.date_next_online, DATE_FORMAT(p.date_next_online,'%Y/%m/%d %H:%i'), NULL) AS date_next_online
                  , IF(NOW() < p.date_next_online2, DATE_FORMAT(p.date_next_online2,'%Y/%m/%d %H:%i'), NULL) AS date_next_online2
                  , IF(NOW() < p.date_next_online3,DATE_FORMAT(p.date_next_online3,'%Y/%m/%d %H:%i'), NULL) AS date_next_online3
                  , s.session_type, s.component_bit, s.num_viewers, s.freechat_mode, s.hidden_key, s.lovense_status
                  , IF (s.lovense_expire_date >= NOW(), 1, 0) AS lovense_in_use
               FROM vc_ranking a
                  , vc_user u
                  , vc_performer p
               LEFT JOIN vc_active_session s ON s.user_id = p.user_id
               WHERE ${week} > 0
                    AND a.ranking_type = ?
                    AND a.user_id = u.user_id
                    AND u.user_id = p.user_id
                    AND u.user_status = 1
                    AND u.test_flag = 0
                    AND a.date_modified > DATE_SUB(DATE_FORMAT(NOW(),'%Y-%m-01'), INTERVAL 1 month)
                    AND u.goods_id NOT IN (1025301,1065507,1077303) `

    if (dy_offline) {
      sql += ` AND u.user_id NOT IN (SELECT user_id FROM vc_active_session s
               WHERE s.break_mode = 0
               AND s.hidden_key = '')`
    }
    if (kl_show) {
      sql += ` AND u.user_id NOT IN 
                (SELECT user_id FROM vc_user_category uc1 
                WHERE uc1.category_id IN (9906,9907,9908,9913))
               AND (u.user_id IN 
                (SELECT user_id FROM vc_user_category uc2 
                WHERE uc2.category_id IN (3102,3106,2003,1506,1500)) 
                OR p.age >= 30)`
    }

    const order = ` ORDER BY ${week} ASC`
    sql = `${sql} ${order} LIMIT ${limit}`

    console.log(sql)
    console.log(ranking_type)

    try {
      const results = await this.query({ sql: sql, values: [ranking_type] })
      const performerRanking = results as PerformerRankingType[]
      logger.info("RankingDAO->getRankingOnly->result")
      //logger.info(performerRanking)
      if (performerRanking.length > 0) return performerRanking
      else return []
    } catch (error) {
      logger.error("RankingDAO->getRankingOnly->error")
      logger.error(error)
    }
    return []
  }
}
