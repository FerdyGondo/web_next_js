import DAO from "./dao"
import { logger } from "@/app/lib/logger"
import {
  REGULAR_POINT_TYPE,
  SESSION_HISTORY_LIMIT,
  SESSION_HISTORY_PERIOD,
} from "@/app/conf/config"
import { SessionHistoryType } from "@/types/session"

const TABLE = "vc_session"
export default class SessionDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getUserPointUsage(master_user_id: number, days: number = 14) {
    if (!master_user_id) {
      return 0
    }

    try {
      const results = await this.query({
        sql: `SELECT IFNULL(SUM(total_points), 0) as total_points
              FROM vc_user a, vc_session b
              WHERE a.master_user_id = ?
              AND a.user_status = 1
              AND a.user_id = b.user_id
              AND b.date_created > date_sub(now(), interval ? day)
              AND b.point_type = 2000
              AND b.total_points > 0`,
        values: [master_user_id, days],
      })

      const total_points = results as any
      logger.info("sessionDAO->getUserPointUsage")
      logger.info(total_points)
      if (total_points.length > 0 && total_points[0].total_points)
        return total_points[0].total_points
      else return 0
    } catch (error) {
      logger.error("SessionDAO->getUserPointUsage->error")
      logger.error(error)
    }
  }

  public async getLastSessionDate(user_id: number, performer_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT MAX(date_created) date_last_session
              FROM ${TABLE}
              WHERE user_id = ?
              AND performer_id = ?`,
        values: [user_id, performer_id],
      })
      const session = results as any
      logger.info("sessionDAO->getLastSessionDate")
      logger.info(session)
      if (session.length > 0) {
        return session[0]
      } else {
        return {}
      }
    } catch (error) {
      logger.error("SessionDAO->getLastSessionDate->error")
      logger.error(error)
    }
  }

  // Restriction 1 : Change the point amount from 3 to 6 points that need to be used to write comment (6 points within one month)
  // Restriction 3 : He has to spend another 6 points from last_comment_date to now to write the second comment and so on
  public async getTotalSessionPoints(
    user_id: number,
    pf_id: number,
    last_comment_date?: any,
  ) {
    logger.info("getTotalSessionPoints pf_id", pf_id)
    let sql = `SELECT SUM(total_points) AS sumOfTotalPoints
                FROM ${TABLE}
                WHERE user_id = ?
                AND performer_id = ?
                AND point_type = ${REGULAR_POINT_TYPE}`
    let values = [user_id, pf_id]

    if (last_comment_date) {
      sql += " AND date_created > ?"
      values.push(last_comment_date)
    } else {
      sql += " AND date_created > DATE_SUB(NOW(), interval 30 day)"
    }

    try {
      const totalPoint = (await this.query({
        sql: sql,
        values: values,
      })) as any

      if (totalPoint.length > 0 && totalPoint[0].sumOfTotalPoints)
        return totalPoint[0].sumOfTotalPoints
      else return 0
    } catch (error) {
      logger.error("SessionDAO->getTotalSessionPoints->error")
      logger.error(error)
    }
  }

  public async getSessionHistory(
    user_id: number,
    order: string,
    period: number = SESSION_HISTORY_PERIOD,
    limit: number,
    page: number = 1,
  ) {
    let sql = `SELECT SQL_CALC_FOUND_ROWS 
                      a.user_name, 
                      a.site_id, 
                      a.total_points, 
                      a.performer_id, 
                      a.performer_name,
                      vs.session_type,
                      vs.component_bit,
                      vs.freechat_mode,
                      a.date_created,
                      vs.hidden_key,
                      DATE_FORMAT(a.date_created, '%Y/%c/%e') start_date_jp,
                      DATE_FORMAT(a.date_created, '%c/%e/%Y') start_date_en,
                      DATE_FORMAT(a.date_created, '%a') dayofweek,
                      DATE_FORMAT(a.date_created, '%l:%i:%s') start_time, 
                      DATE_FORMAT(a.date_created, '%p') AMPM,
                      SEC_TO_TIME(a.duration) duration
               FROM ${TABLE} a
               LEFT JOIN vc_active_session vs on (a.performer_id = vs.user_id)
               WHERE a.user_id = ?
                AND a.date_created >= date_sub(now(), interval ? day)`

    if (order === "pf") {
      sql += " order by a.performer_name, a.date_created desc"
    } else {
      sql += " order by a.date_created desc, a.performer_name"
    }

    if (page > 0) {
      limit = limit ? limit : SESSION_HISTORY_LIMIT
      sql += page > 0 ? ` limit ${(page - 1) * limit}, ${limit}` : ""
    } else {
      if (limit > 0) {
        sql += ` limit ${limit}`
      }
    }

    try {
      const sessionHistory = (await this.query({
        sql: sql,
        values: [user_id, period],
      })) as SessionHistoryType[]

      const total = await this.getFoundRow()

      if (sessionHistory.length > 0 && sessionHistory)
        return [sessionHistory, total.total]
      else return [[], 0]
    } catch (error) {
      logger.error("SessionDAO->getSessionHistory->error")
      logger.error(error)
    }
  }
}
