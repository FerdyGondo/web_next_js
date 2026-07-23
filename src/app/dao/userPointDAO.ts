import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_point"

export default class UserPointDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async updatePoints(
    master_user_id: number,
    points: number,
    add: boolean = true,
  ) {
    if (!master_user_id || !points) {
      return false
    }

    let values = [points, master_user_id, points]

    let sql = `UPDATE vc_user_point
               SET points = points - ?
               WHERE master_user_id = ? 
               AND points >= ?`

    if (add) {
      sql = `UPDATE vc_user_point
             SET points = points + ?
             WHERE master_user_id = ?`
      values.pop()
    }

    try {
      const results = await this.query({
        sql: sql,
        values: values,
      })

      const user = results as {}
      return user
    } catch (error) {
      logger.error(`UserPointDAO->updatePoints->error`)
      logger.error(sql)
      logger.error(values)
      logger.error(error)
      return false
    }
  }
}
