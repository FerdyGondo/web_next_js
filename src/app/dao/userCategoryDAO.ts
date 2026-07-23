import { CategoryType } from "@/types/category"
import { logger } from "../lib/logger"
import DAO from "./dao"

const TABLE = "vc_user_category"
export default class UserCategoryDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async search(user_id: number) {
    try {
      let sql = `SELECT uc.category_id, c.category_domain 
      FROM ${TABLE} uc JOIN vc_category c ON (uc.category_id = c.category_id)
      WHERE uc.user_id = ?`

      let values = [user_id]

      const results = await this.query({
        sql: sql,
        values: values,
      })
      const category = results as CategoryType[]
      logger.info("UserCategoryDAO->getUserCategory")
      logger.info(category)
      if (category.length > 0) return category
      return {}
    } catch (error) {
      logger.error("UserCategoryDAO->getUserCategory->error")
      logger.error(error)
    }
  }

  public async delete(user_id: number, category_id: number) {
    try {
      let sql = `DELETE FROM ${TABLE} WHERE user_id = ? AND category_id = ?`
      let values = [user_id, category_id]

      const result = await this.query({
        sql: sql,
        values: values,
      })
      return result
    } catch (error) {
      logger.error("UserCategoryDAO->delete->error")
      logger.error(error)
    }
  }

  public async deleteByCategoryDomain(
    user_id: number,
    category_domain: string,
  ) {
    try {
      let sql = `DELETE FROM ${TABLE} uc JOIN vc_category c ON (uc.category_id = c.category_id)
      WHERE uc.user_id = ? AND c.category_domain = ?`

      let values = [user_id, category_domain]

      const result = await this.query({
        sql: sql,
        values: values,
      })
      logger.info("UserCategoryDAO deleteByCategoryDomain error", result)
      return result
    } catch (error) {
      logger.error("UserCategoryDAO->deleteByCategoryDomain->error")
      logger.error(error)
    }
  }
}

// Please ignore developer notes:
// public async save (params:any) {
//   try{
//     let sql = `INSERT INTO ${TABLE} (user_id, category_id, date_created, date_modified) VALUES (?, ?, NOW(), NOW()) `,
//      values = [params.user_id, params.category_id]

//     const result = await this.query({
//       sql: sql,
//       values: values
//     })
//     return result
//   }catch (e) {
//     logger.error("UserCategoryDAO->save->error")
//     logger.error(e)
//   }
// }
