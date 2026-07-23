import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_high_roller"
export default class UserHighRollerDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getHighRoller(master_user_id: number) {
    try {
      let sql = `SELECT highroller_status FROM ${TABLE} WHERE master_user_id = ?`
      let values = [master_user_id]

      const results = (await this.query({
        sql: sql,
        values: values,
      })) as any
      logger.info(`getHighRoller master_user_id : ${master_user_id}`)
      logger.info(`getHighRoller results : ${results}`)
      if (results && results.length > 0) return results[0].highroller_status
      else return 0
    } catch (error) {
      logger.error("UserHighRollerDAO->getHighRoller->error")
      logger.error(error)
    }
  }
}
