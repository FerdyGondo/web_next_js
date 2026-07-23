import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_statistics"
export default class UserStatisticsDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async updateLogin(master_user_id: number) {
    logger.info("userStatistics->updateLogin")

    try {
      const results = await this.query({
        sql: `INSERT into ${TABLE} 
                (master_user_id, date_last_login, max_date_created, date_created, date_modified) 
              VALUES 
                (?, now(), now(), now(), now())
              on duplicate key
              UPDATE date_last_login = now()`,
        values: [master_user_id],
      })
      const user = results as {}
      return user
    } catch (error) {
      logger.error("UserStatisticsDAO->updateLogin->error")
      logger.error(error)
    }
  }
}
