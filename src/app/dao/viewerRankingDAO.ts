import DAO from "./dao"
import { RankingType } from "@/types/user"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_viewer_ranking"
export default class ViewerRankingDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getVwrRankWithCache(master_user_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT 
                amount_spent, 
                is_svip, 
                coupon_count, 
                past_svip_count, 
                expiry_date
              FROM ${TABLE}
              WHERE master_user_id = ?`,
        values: [master_user_id],
      })

      const viewer = results as RankingType[]
      if (viewer.length > 0) return viewer[0]
      else return {}
    } catch (error) {
      logger.error("ViewerRankingDAO->getVwrRankWithCache->error")
      logger.error(error)
    }
  }
}
