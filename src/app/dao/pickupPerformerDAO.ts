import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_pickup_performer"

export default class PickupPerformerDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getPickupPerformers(
    limit: number,
    site_id: number,
    user_type: number | null = null,
  ) {
    try {
      // Ensure limit is a valid integer to prevent SQL injection
      const safeLimit = Math.max(
        1,
        Math.min(100, parseInt(String(limit)) || 10),
      )

      // Dynamically add the correct show_xxx column check if user_type is not null
      let showColumnCondition = ""
      if (user_type !== null) {
        showColumnCondition = `AND pp.show_${user_type} = 1`
      } else {
        showColumnCondition = `AND (pp.show_205 = 1 OR pp.show_206 = 1 OR pp.show_208 = 1)`
      }

      const sql = `
        SELECT pp.user_id,
        pp.user_name,
        pp.status_flag,
        pp.show_205,
        pp.show_206,
        pp.show_208,
        pp.show_prime
        FROM ${TABLE} pp, vc_user u
        WHERE pp.user_id = u.user_id
        AND u.user_status = 1
        AND u.user_type = 210
        AND u.site_id = ?
        ${showColumnCondition}
        ORDER BY u.date_last_login DESC
        LIMIT ${safeLimit}
      `
      const results = await this.query({
        sql: sql,
        values: [Number(site_id)],
      })

      const performers = results as any
      logger.info("PickupPerformerDAO->getPickupPerformers")

      if (performers.length > 0) return performers
      return []
    } catch (error) {
      logger.error("PickupPerformerDAO->getPickupPerformers->error")
      logger.error(error)
      return []
    }
  }
}
