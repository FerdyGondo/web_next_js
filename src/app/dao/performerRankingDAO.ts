import DAO from "./dao"
import { RankingType } from "@/types/performer"
import { logger } from "@/app/lib/logger"

const TABLE = "vc_ranking"
export default class PerformerRankingDAO extends DAO {
  constructor(db: string) {
    super(db, TABLE)
  }

  public async getPfRankWithCache(user_id: number) {
    try {
      const results = await this.query({
        sql: `SELECT user_id, this_week, last_week, ranking_type
        FROM ${TABLE}
        where user_id = ?
        and ranking_type in (1,8,2,11,14,17)
        and this_week < 31
        and this_week > 0`,
        values: [user_id],
      })

      const rankings = results as RankingType[]
      if (rankings.length > 0) return rankings
      else return {}
    } catch (error) {
      logger.error("PerformerRankingDAO->getPfRankWithCache->error")
      logger.error(error)
    }
  }
}
