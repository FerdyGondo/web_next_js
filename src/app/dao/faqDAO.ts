import DAO from "./dao"
import { FaqType } from "@/types/faq"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_site_faq"
export default class FaqDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getFaq(site: string) {
    try {
      const results = await this.query({
        sql: `SELECT 
                faq_id,
                faq_site,
                subject_id,
                subject,
                question,
                answer
              FROM vc_site_faq f
              WHERE faq_status = 1 AND faq_site = ?
              ORDER BY subject_id, question_no ASC`,
        values: [site],
      })
      const faq = results as FaqType[]
      return faq
    } catch (error) {
      logger.error("FaqDAO->getFaq->error")
      logger.error(error)
    }
  }
}
