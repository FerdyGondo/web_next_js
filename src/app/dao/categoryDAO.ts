import DAO from "./dao"
import { CategoryType } from "@/types/category"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_category"
export default class CategoryDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async search(category_domain: string, category_id?: number) {
    try {
      let sql = `SELECT category_id, category_name, category_domain, description FROM ${TABLE}`
      let values = [category_domain]
      if (category_id) {
        sql += " WHERE category_id = ?"
        values = [String(category_id)]
      } else {
        sql += " WHERE category_domain = ?"
      }

      const results = await this.query({
        sql: sql,
        values: values,
      })
      const category = results as CategoryType[]
      logger.info(category)
      if (category.length > 0) return category
    } catch (error) {
      logger.error("CategoryDAO->getCategory->error")
      logger.error(error)
    }
  }
}
