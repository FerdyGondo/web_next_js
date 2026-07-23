import DAO from "./dao"
import { UserType } from "@/types/user"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_royal_user"
export default class RoyalUserDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async isMember(user_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT 
                user_id,
                expire_date
              FROM ${TABLE}
              WHERE user_id = ? AND royal_user_status = 1`,
        values: [user_id],
      })
      const user = results as UserType[]
      if (user.length > 0) return user[0]
      else return {}
    } catch (error) {
      logger.error("RoyalUserDAO->isMember->error")
      logger.error(error)
    }
  }
}
