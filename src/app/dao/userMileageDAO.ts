import DAO from "./dao"
import { UserMileageType } from "@/types/user"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user_mileage"
export default class UserMileageDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getValidMileage(master_user_id: number) {
    logger.info("UserMileageDAO->getValidMileage")

    try {
      const results = await this.query({
        sql: `SELECT SQL_CALC_FOUND_ROWS
                mileage_id, balance
              FROM ${TABLE}
              WHERE balance > 0
                AND master_user_id = ?
                AND expire_date > now()
              ORDER BY date_created ASC`,
        values: [master_user_id],
      })

      const mileages = results as UserMileageType[]
      const total = (await this.getFoundRow()) as any

      if (mileages.length > 0) return [total.total as number, mileages]
      else return [0, []]
    } catch (error) {
      logger.error("UserMileageDAO->getValidMileage->error")
      logger.error(error)
    }
  }

  public async getMileageBalance(master_user_id: number) {
    logger.info("UserMileageDAO->getMileageBalance")

    try {
      const results = await this.query({
        sql: `SELECT sum(balance) mileage
              FROM ${TABLE}
              WHERE balance <> 0
                AND expire_date > NOW()
                AND master_user_id = ?`,
        values: [master_user_id],
      })

      const balance = results as any
      if (balance.length > 0) return Number(balance[0]["mileage"])
      else return 0
    } catch (error) {
      logger.error("UserMileageDAO->getMileageBalance->error")
      logger.error(error)
    }
  }
}
