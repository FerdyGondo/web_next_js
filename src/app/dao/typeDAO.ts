import DAO from "./dao"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_type"

export default class TypeDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getNgWord() {
    try {
      const ng_word = (await this.query({
        sql: `SELECT type_text FROM ${TABLE} WHERE type_domain = 'ng_word' and type_value = 1`,
        values: [],
      })) as any
      logger.info("ng_word: " + ng_word)
      if (ng_word && ng_word.length > 0) return ng_word[0]
      else return {}
    } catch (error) {
      logger.error("TypeDAO->getNgWord->error")
      logger.error(error)
    }
  }
}
