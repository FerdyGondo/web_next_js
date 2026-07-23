import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_tracking"
export default class TrackingDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getUserPointUsage(master_user_id: number, days: number = 90) {
    if (!master_user_id) {
      return 0
    }

    try {
      const results = await this.query({
        sql: `SELECT IFNULL(SUM(if(charge_type = 480, -1, 1) * b.points), 0) AS off_session_points
              FROM vc_user a, vc_tracking b
              WHERE a.master_user_id = ?
                AND b.date_applied > date_sub(now(), interval ? day)
                AND a.user_id = b.user_id
                AND b.charge_type IN (454,470,480,481,484)`,
        values: [master_user_id, days],
      })

      const off_session_points = results as any
      logger.info("TrackingDAO->getUserPointUsage")
      logger.info(off_session_points)
      if (
        off_session_points.length > 0 &&
        off_session_points[0].off_session_points
      )
        return off_session_points[0].off_session_points
      else return 0
    } catch (error) {
      logger.error("TrackingDAO->getUserPointUsage->error")
      logger.error(error)
    }
  }

  public async checkRecordIn5sec(user_id: number) {
    if (!user_id) {
      return false
    }

    try {
      const results = await this.query({
        sql: `SELECT count(*) as count
              FROM ${TABLE}
              WHERE user_id = ?
                AND charge_type = 440
                AND date_applied >= DATE_SUB(now(), interval 5 second)
                AND to_user_id = ? `,
        values: [user_id, user_id],
      })

      const tracking = results as any
      return tracking[0]["count"]
    } catch (error) {
      logger.error("TrackingDAO->checkRecordIn5sec->error")
      logger.error(error)
      return false
    }
  }
}
