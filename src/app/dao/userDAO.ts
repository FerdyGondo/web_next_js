import DAO from "./dao"
import { UserType, ScreenName } from "@/types/user"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_user"
export default class UserDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getUserPoints(master_user_id: number) {
    logger.info("UserDAO->getUserPoints")

    try {
      const results = await this.query({
        sql: `select points 
              FROM vc_user_point
              WHERE master_user_id = ?`,
        values: [master_user_id],
      })
      const user = results as UserType[]
      if (user.length > 0) return user[0]
      else return {}
    } catch (error) {
      logger.error("UserDAO->getUserPoints->error")
      logger.error(error)
    }
  }

  public async getUserByID(user_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT 
                user_name,
                user_type,
                user_id,
                master_user_id,
                site_id,
                night_work_flag ,
                user_status,
                first_site_login,
                date_first_login,
                test_flag,
                suspend_status,
                email,
                notice_email,
                login_notice_flag,
                date_first_sales,
                date_last_sales
              FROM vc_user u
              WHERE user_status = 1 AND user_id = ?`,
        values: [user_id],
      })
      const user = results as UserType[]
      if (user.length > 0) return user[0]
      else return {}
    } catch (error) {
      logger.error("UserDAO->getUserByID->error")
      logger.error(error)
    }
  }

  public async getUserByMasterID(master_user_id: number, sn?: string) {
    try {
      let sql = `SELECT 
                  user_name,
                  user_type,
                  user_id,
                  master_user_id,
                  site_id,
                  night_work_flag ,
                  user_status,
                  first_site_login,
                  date_first_login,
                  test_flag,
                  suspend_status,
                  email,
                  notice_email,
                  date_first_sales,
                  date_last_sales
                FROM vc_user u
                WHERE user_status = 1
                AND master_user_id = ?`
      let values = [master_user_id] as any

      if (sn) {
        sql = `SELECT 
                    user_name,
                    user_type,
                    user_id,
                    master_user_id,
                    site_id,
                    night_work_flag ,
                    user_status,
                    first_site_login,
                    date_first_login,
                    test_flag,
                    suspend_status,
                    email,
                    notice_email,
                    date_first_sales,
                    date_last_sales
                  FROM vc_user u
                  WHERE user_status = 1
                  AND master_user_id = ? AND user_name = ?`
        values.push(sn)
      }

      const results = await this.query({
        sql: sql,
        values: values,
      })
      const user = results as UserType[]
      if (user.length > 0) return user[0]
      else return {}
    } catch (error) {
      logger.error("UserDAO->getUserByMasterID->error")
      logger.error(error)
    }
  }

  public async getScreenNames(master_user_id: number): Promise<ScreenName[]> {
    try {
      const results = await this.query({
        sql: `SELECT user_id,
                     master_user_id,
                     user_name,
                     user_type
              FROM vc_user 
              WHERE user_status = 1 
                AND master_user_id = ?
              ORDER BY date_last_login DESC`,
        values: [master_user_id],
      })

      return results as ScreenName[]
    } catch (error) {
      logger.error("UserDAO->getScreenNames->error")
      logger.error(error)

      return []
    }
  }
}
