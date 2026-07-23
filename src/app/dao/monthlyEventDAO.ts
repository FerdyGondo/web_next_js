import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_monthly_event"
export default class MonthlyEventDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async checkParticipate(master_user_id: number) {
    if (!master_user_id) return false

    try {
      let sql = `SELECT COUNT('x') as counts
                 FROM ${TABLE}
                 WHERE master_user_id = ?
                  AND date_created > DATE_FORMAT(now(), '%Y-%m-01')
                  AND date_created < now()`
      let values = [master_user_id]

      const results = (await this.query({
        sql: sql,
        values: values,
      })) as any

      return results[0].counts
    } catch (error) {
      logger.error("MonthlyEventDAO->checkParticipate->error")
      logger.error(error)
    }
  }
}
